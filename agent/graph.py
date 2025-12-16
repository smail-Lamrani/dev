from dotenv import load_dotenv
from langchain.globals import set_verbose, set_debug
from langchain_huggingface import ChatHuggingFace, HuggingFaceEndpoint
from langchain_core.output_parsers import PydanticOutputParser
from langchain_core.prompts import ChatPromptTemplate
from langgraph.constants import END
from langgraph.graph import StateGraph

from agent.prompts import *
from agent.states import *
from agent.tools import write_file, read_file, get_current_directory, list_files

_ = load_dotenv()

set_debug(True)
set_verbose(True)

llm_endpoint = HuggingFaceEndpoint(
    repo_id="Qwen/Qwen2.5-Coder-7B-Instruct",
    task="text-generation",
    max_new_tokens=4096,
    temperature=0.7,
)
llm = ChatHuggingFace(llm=llm_endpoint)

# Parsers for structured output
plan_parser = PydanticOutputParser(pydantic_object=Plan)
task_plan_parser = PydanticOutputParser(pydantic_object=TaskPlan)


def planner_agent(state: dict) -> dict:
    """Converts user prompt into a structured Plan."""
    user_prompt = state["user_prompt"]
    
    prompt = ChatPromptTemplate.from_messages([
        ("system", "You are a project planner. Output your response as valid JSON that matches the following schema:\n{format_instructions}"),
        ("human", "{user_request}")
    ])
    
    chain = prompt | llm | plan_parser
    resp = chain.invoke({
        "user_request": user_prompt,
        "format_instructions": plan_parser.get_format_instructions()
    })
    
    if resp is None:
        raise ValueError("Planner did not return a valid response.")
    return {"plan": resp}


def architect_agent(state: dict) -> dict:
    """Creates TaskPlan from Plan."""
    plan: Plan = state["plan"]
    
    prompt = ChatPromptTemplate.from_messages([
        ("system", "You are a software architect. Output your response as valid JSON that matches the following schema:\n{format_instructions}"),
        ("human", "{architect_request}")
    ])
    
    chain = prompt | llm | task_plan_parser
    resp = chain.invoke({
        "architect_request": architect_prompt(plan=plan.model_dump_json()),
        "format_instructions": task_plan_parser.get_format_instructions()
    })
    
    if resp is None:
        raise ValueError("Architect did not return a valid response.")

    resp.plan = plan
    print(resp.model_dump_json())
    return {"task_plan": resp}


def coder_agent(state: dict) -> dict:
    """Coder agent that generates code and writes files directly."""
    coder_state: CoderState = state.get("coder_state")
    if coder_state is None:
        coder_state = CoderState(task_plan=state["task_plan"], current_step_idx=0)

    steps = coder_state.task_plan.implementation_steps
    if coder_state.current_step_idx >= len(steps):
        return {"coder_state": coder_state, "status": "DONE"}

    current_task = steps[coder_state.current_step_idx]
    existing_content = read_file.invoke(current_task.filepath)

    # Create a prompt that asks the LLM to generate the full file content
    coder_prompt = ChatPromptTemplate.from_messages([
        ("system", """You are the CODER agent. You implement engineering tasks by writing complete file contents.

RULES:
- Output ONLY the file content, no explanations or markdown code blocks.
- Implement the FULL file content.
- Maintain consistent naming of variables, functions, and imports.
- Make sure the code is complete and functional."""),
        ("human", """Task: {task_description}
File: {filepath}
Existing content (if any):
{existing_content}

Write the complete content for this file:""")
    ])

    chain = coder_prompt | llm
    response = chain.invoke({
        "task_description": current_task.task_description,
        "filepath": current_task.filepath,
        "existing_content": existing_content if existing_content else "(empty file)"
    })
    
    # Extract the content from the response
    file_content = response.content.strip()
    
    # Remove markdown code blocks if present
    if file_content.startswith("```"):
        lines = file_content.split("\n")
        # Remove first line (```language) and last line (```)
        if lines[-1].strip() == "```":
            lines = lines[1:-1]
        else:
            lines = lines[1:]
        file_content = "\n".join(lines)
    
    # Write the file using the tool
    result = write_file.invoke({"path": current_task.filepath, "content": file_content})
    print(f"Written file: {result}")

    coder_state.current_step_idx += 1
    return {"coder_state": coder_state}


graph = StateGraph(dict)

graph.add_node("planner", planner_agent)
graph.add_node("architect", architect_agent)
graph.add_node("coder", coder_agent)

graph.add_edge("planner", "architect")
graph.add_edge("architect", "coder")
graph.add_conditional_edges(
    "coder",
    lambda s: "END" if s.get("status") == "DONE" else "coder",
    {"END": END, "coder": "coder"}
)

graph.set_entry_point("planner")
agent = graph.compile()
if __name__ == "__main__":
    result = agent.invoke({"user_prompt": "Build a colourful modern todo app in html css and js"},
                          {"recursion_limit": 100})
    print("Final State:", result)
