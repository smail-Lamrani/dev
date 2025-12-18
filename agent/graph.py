import re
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


def clean_llm_output(content: str, filepath: str) -> str:
    """Clean up LLM-generated code by removing markdown artifacts and explanatory text."""
    
    # Remove markdown code blocks at the start
    if content.startswith("```"):
        lines = content.split("\n")
        # Remove first line (```language)
        lines = lines[1:]
        content = "\n".join(lines)
    
    # Remove trailing markdown code block closer and any text after it
    if "```" in content:
        # Find the last occurrence of ``` that closes the code block
        parts = content.split("```")
        # Take only the first part (the actual code)
        content = parts[0]
    
    # Determine the file type
    ext = filepath.lower().split(".")[-1] if "." in filepath else ""
    
    # Remove explanatory text that often appears at the end
    # Look for common patterns that indicate the end of code
    if ext == "html":
        # For HTML, find the closing </html> tag and cut there
        match = re.search(r"</html>\s*", content, re.IGNORECASE)
        if match:
            content = content[:match.end()].strip()
    elif ext == "css":
        # For CSS, find the last closing brace and cut there
        # Also remove any text that starts with "This" or explanatory phrases
        lines = content.split("\n")
        cleaned_lines = []
        for line in lines:
            # Stop if we hit explanatory text
            if re.match(r"^\s*(This|The|Note|Here|I've|These|Above|Below|For|To|In|It|We)", line.strip()):
                break
            cleaned_lines.append(line)
        content = "\n".join(cleaned_lines).rstrip()
    elif ext == "js":
        # For JS, similar cleaning
        lines = content.split("\n")
        cleaned_lines = []
        for line in lines:
            if re.match(r"^\s*(This|The|Note|Here|I've|These|Above|Below|For|To|In|It|We)", line.strip()):
                break
            cleaned_lines.append(line)
        content = "\n".join(cleaned_lines).rstrip()
    
    # Final cleanup
    content = content.strip()
    
    return content


llm_endpoint = HuggingFaceEndpoint(
    repo_id="Qwen/Qwen2.5-Coder-32B-Instruct",
    task="text-generation",
    max_new_tokens=5096,#4096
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
        ("system", """You are a project planner. Your job is to create a detailed project plan.
You MUST output ONLY valid JSON that matches the schema below. No other text or explanation.

{format_instructions}

EXAMPLE OUTPUT (for a todo app):
{{
  "name": "Todo App",
  "description": "A simple web-based todo application",
  "techstack": "HTML, CSS, JavaScript",
  "features": ["Add tasks", "Mark complete", "Delete tasks"],
  "files": [
    {{"path": "index.html", "purpose": "Main HTML structure"}},
    {{"path": "styles.css", "purpose": "Styling for the application"}},
    {{"path": "app.js", "purpose": "Application logic and interactivity"}}
  ]
}}

Remember: Output ONLY the JSON object, nothing else."""),
        ("human", "Create a project plan for: {user_request}")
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
        ("system", """You are a senior software architect with expertise in modern web development and best practices.
Your job is to break down a project plan into detailed, professional implementation tasks.

You MUST output ONLY valid JSON data (NOT a JSON schema). No other text or explanation.

{format_instructions}

EXAMPLE OUTPUT (for a Todo App):
{{
  "implementation_steps": [
    {{
      "filepath": "index.html",
      "task_description": "Create a semantic HTML5 structure with: DOCTYPE declaration, responsive meta viewport, linked CSS/JS files, accessible navigation with ARIA labels, main content container with task list section, modal for task creation/editing, and footer with credits. Use BEM-style class naming for styling hooks."
    }},
    {{
      "filepath": "styles.css",
      "task_description": "Implement a modern CSS design system with: CSS custom properties for colors/spacing/typography, dark/light theme support using prefers-color-scheme, flexbox/grid layouts, smooth transitions and micro-animations, glassmorphism effects, responsive breakpoints for mobile/tablet/desktop, hover states and focus indicators for accessibility, and loading/empty states styling."
    }},
    {{
      "filepath": "app.js",
      "task_description": "Build a modular JavaScript application with: ES6+ class-based architecture, localStorage persistence for tasks, CRUD operations (create/read/update/delete), drag-and-drop reordering, search and filter functionality, keyboard shortcuts, form validation with user feedback, event delegation for performance, and error handling with user-friendly messages."
    }}
  ]
}}

CRITICAL RULES:
- Each step MUST have ONLY TWO fields: "filepath" and "task_description"
- Do NOT add any other fields like "dependencies", "imports", "expected_function_signatures", "data_flow", etc.
- Write DETAILED task descriptions that specify exactly what to implement (include all context in the description)
- Include dependency information INSIDE the task_description text, not as separate fields
- Output actual DATA, not a schema definition
- Do NOT include "$schema", "type", "properties" or any schema keywords
- Keep file paths simple and relative (e.g., "styles.css" not "/styles.css")
- Order tasks by dependency (files that are imported first should be created first)
- Output ONLY the JSON object, nothing else"""),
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
    
    # Get context from already-generated files
    project_files = get_all_project_files()
    context_files = "\n\n".join([
        f"=== {path} ===\n{content}" 
        for path, content in project_files.items()
        if path != current_task.filepath  # Don't include the file we're generating
    ])

    # Create a prompt that asks the LLM to generate the full file content
    coder_prompt = ChatPromptTemplate.from_messages([
        ("system", """You generate COMPLETE, PRODUCTION-READY code for a single file.

RULES:
- Output must contain code ONLY (no ``` blocks or explanations)
- Generate full file, not fragments
- The file must work with the other project files provided as context
- Use the SAME IDs, classes, and selectors as defined in the HTML file
- If HTML has id="task-input", your JS must use getElementById("task-input")

QUALITY REQUIREMENTS:

HTML: valid HTML5, meta viewport, linked CSS/JS, forms, responsive
CSS: CSS variables, dark theme, responsive, hover/focus states
JS: ES6+, CRUD if needed, form validation, error handling

OUTPUT: code only, no markdown blocks, no explanations"""),
        ("human", """TASK: {task_description}

FILE TO GENERATE: {filepath}

OTHER PROJECT FILES (use these for context - match IDs and classes!):
{context_files}

EXISTING CONTENT OF THIS FILE:
{existing_content}

Generate the complete content for {filepath}:"""
        )
    ])

    chain = coder_prompt | llm
    response = chain.invoke({
        "task_description": current_task.task_description,
        "filepath": current_task.filepath,
        "context_files": context_files if context_files else "(no other files yet)",
        "existing_content": existing_content if existing_content else "(empty file)"
    })
    
    # Extract the content from the response
    file_content = response.content.strip()
    
    # Clean up the LLM output
    file_content = clean_llm_output(file_content, current_task.filepath)
    
    # Write the file using the tool
    result = write_file.invoke({"path": current_task.filepath, "content": file_content})
    print(f"Written file: {result}")

    coder_state.current_step_idx += 1
    return {"coder_state": coder_state}


def get_all_project_files() -> dict:
    """Read all files from the current project root."""
    from agent.tools import get_project_root, list_files, read_file
    
    project_root = get_project_root()
    files_content = {}
    
    if project_root.exists():
        for file_path in project_root.rglob("*"):
            if file_path.is_file():
                try:
                    rel_path = str(file_path.relative_to(project_root))
                    with open(file_path, "r", encoding="utf-8") as f:
                        files_content[rel_path] = f.read()
                except Exception:
                    pass
    
    return files_content


def validator_agent(state: dict) -> dict:
    """Validates consistency between generated files (HTML, CSS, JS)."""
    
    files = get_all_project_files()
    
    if not files:
        return {"validation_result": "OK", "validation_issues": []}
    
    # Build a summary of all files for the LLM
    files_summary = "\n\n".join([
        f"=== {path} ===\n{content}" 
        for path, content in files.items()
    ])
    
    validator_prompt = ChatPromptTemplate.from_messages([
        ("system", """You are a code validator. Analyze the provided files and check for INCONSISTENCIES.

CHECK FOR:
1. JavaScript getElementById/querySelector calls that reference IDs/classes NOT in the HTML
2. CSS selectors that target classes/IDs NOT used in the HTML
3. HTML script/link src paths that don't match actual file names
4. Event listener attachments to non-existent elements

OUTPUT FORMAT:
If there are issues, output a JSON array like:
{{"issues": [
  {{"file": "script.js", "problem": "getElementById('task-input') but HTML has id='new-task'", "fix": "Change JS to use 'new-task' or change HTML id to 'task-input'"}},
  {{"file": "styles.css", "problem": ".task-buttons not used in HTML", "fix": "Remove unused selector or add class to HTML"}}
]}}

If NO issues found, output exactly:
{{"issues": []}}

OUTPUT ONLY THE JSON, nothing else."""),
        ("human", """Analyze these files for inconsistencies:

{files}

Output the validation result as JSON:""")
    ])
    
    chain = validator_prompt | llm
    response = chain.invoke({"files": files_summary})
    
    result_text = response.content.strip()
    
    # Try to parse the result
    try:
        import json
        # Clean up potential markdown
        if result_text.startswith("```"):
            result_text = result_text.split("\n", 1)[1]
        if "```" in result_text:
            result_text = result_text.split("```")[0]
        
        result = json.loads(result_text)
        issues = result.get("issues", [])
        
        if issues:
            print(f"Validator found {len(issues)} issues:")
            for issue in issues:
                print(f"  - {issue.get('file')}: {issue.get('problem')}")
            return {"validation_result": "ISSUES_FOUND", "validation_issues": issues, "all_files": files}
        else:
            print("Validator: All files are consistent!")
            return {"validation_result": "OK", "validation_issues": []}
    except Exception as e:
        print(f"Validator parsing error: {e}")
        # If can't parse, assume OK
        return {"validation_result": "OK", "validation_issues": []}


def fixer_agent(state: dict) -> dict:
    """Fixes inconsistent files based on validation issues."""
    
    issues = state.get("validation_issues", [])
    all_files = state.get("all_files", {})
    
    if not issues:
        return {"fix_result": "NOTHING_TO_FIX"}
    
    # Group issues by file
    files_to_fix = set(issue.get("file") for issue in issues if issue.get("file"))
    
    # Build context from all files
    context = "\n\n".join([
        f"=== {path} ===\n{content}" 
        for path, content in all_files.items()
    ])
    
    issues_description = "\n".join([
        f"- {issue.get('file')}: {issue.get('problem')} → FIX: {issue.get('fix')}"
        for issue in issues
    ])
    
    for file_to_fix in files_to_fix:
        if file_to_fix not in all_files:
            continue
            
        fixer_prompt = ChatPromptTemplate.from_messages([
            ("system", """You are a code fixer. You must regenerate a file to fix consistency issues.

RULES:
- Output ONLY the fixed file content (no ``` blocks or explanations)
- Make sure IDs, classes, and selectors are consistent across HTML, CSS, and JS
- Keep all functionality intact
- The file must work with the other files in the project"""),
            ("human", """ISSUES TO FIX:
{issues}

ALL PROJECT FILES FOR CONTEXT:
{context}

FILE TO REGENERATE: {filename}

Generate the fixed, complete content for {filename}:""")
        ])
        
        chain = fixer_prompt | llm
        response = chain.invoke({
            "issues": issues_description,
            "context": context,
            "filename": file_to_fix
        })
        
        fixed_content = response.content.strip()
        fixed_content = clean_llm_output(fixed_content, file_to_fix)
        
        # Write the fixed file
        result = write_file.invoke({"path": file_to_fix, "content": fixed_content})
        print(f"Fixed file: {result}")
    
    return {"fix_result": "FIXED", "files_fixed": list(files_to_fix)}




graph = StateGraph(dict)

graph.add_node("planner", planner_agent)
graph.add_node("architect", architect_agent)
graph.add_node("coder", coder_agent)

graph.add_edge("planner", "architect")
graph.add_edge("architect", "coder")

# Coder loops until all files are generated, then goes to END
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
