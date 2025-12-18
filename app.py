from flask import Flask, render_template, request, jsonify, Response, send_file
import sys
import json
import traceback
import zipfile
import io
import os
import re
from pathlib import Path
from datetime import datetime

from agent.graph import agent
from agent.tools import set_project_root, get_project_root, GENERATED_PROJECTS_BASE

app = Flask(__name__, static_folder='static', template_folder='templates')


def create_project_folder(project_name: str) -> Path:
    """Create a unique folder for the project based on name and timestamp."""
    # Slugify the project name
    slug = re.sub(r'[^\w\s-]', '', project_name.lower())
    slug = re.sub(r'[\s_-]+', '-', slug).strip('-')
    if not slug:
        slug = "project"
    
    # Add timestamp for uniqueness
    timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")
    folder_name = f"{slug}_{timestamp}"
    
    project_path = GENERATED_PROJECTS_BASE / folder_name
    project_path.mkdir(parents=True, exist_ok=True)
    
    return project_path


@app.route('/')
def index():
    """Serve the main page."""
    return render_template('index.html')


@app.route('/api/generate', methods=['POST'])
def generate_project():
    """API endpoint to generate a project from a prompt."""
    try:
        data = request.get_json()
        user_prompt = data.get('prompt', '')
        
        if not user_prompt:
            return jsonify({'error': 'No prompt provided'}), 400
        
        # Create a temporary folder name - will be renamed after we get the project name
        temp_folder = create_project_folder("generating")
        set_project_root(temp_folder)
        
        # Run the agent
        result = agent.invoke(
            {"user_prompt": user_prompt},
            {"recursion_limit": 100}
        )
        
        # Extract relevant info from the result
        coder_state = result.get('coder_state')
        if coder_state:
            task_plan = coder_state.task_plan
            plan = task_plan.plan
            
            # Get the final project folder path
            project_folder = get_project_root()
            
            response = {
                'success': True,
                'project': {
                    'name': plan.name,
                    'description': plan.description,
                    'techstack': plan.techstack,
                    'features': plan.features,
                    'files': [{'path': f.path, 'purpose': f.purpose} for f in plan.files]
                },
                'project_folder': project_folder.name,
                'steps_completed': coder_state.current_step_idx,
                'status': result.get('status', 'DONE')
            }
        else:
            response = {
                'success': False,
                'error': 'No valid result from agent'
            }
        
        return jsonify(response)
        
    except Exception as e:
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/download', methods=['GET'])
def download_project():
    """Download the generated project as a ZIP file."""
    try:
        folder_name = request.args.get('folder')
        
        if folder_name:
            project_path = GENERATED_PROJECTS_BASE / folder_name
        else:
            project_path = get_project_root()
        
        if not project_path.exists():
            return jsonify({'error': 'No generated project found'}), 404
        
        # Create a ZIP file in memory
        memory_file = io.BytesIO()
        
        with zipfile.ZipFile(memory_file, 'w', zipfile.ZIP_DEFLATED) as zf:
            for root, dirs, files in os.walk(project_path):
                for file in files:
                    file_path = Path(root) / file
                    arcname = file_path.relative_to(project_path)
                    zf.write(file_path, arcname)
        
        memory_file.seek(0)
        
        download_name = f"{project_path.name}.zip"
        
        return send_file(
            memory_file,
            mimetype='application/zip',
            as_attachment=True,
            download_name=download_name
        )
        
    except Exception as e:
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/projects', methods=['GET'])
def list_projects():
    """List all generated projects."""
    projects = []
    if GENERATED_PROJECTS_BASE.exists():
        for folder in GENERATED_PROJECTS_BASE.iterdir():
            if folder.is_dir():
                file_count = sum(1 for _ in folder.rglob('*') if _.is_file())
                projects.append({
                    'name': folder.name,
                    'file_count': file_count
                })
    return jsonify({'projects': sorted(projects, key=lambda x: x['name'], reverse=True)})


@app.route('/api/project-status', methods=['GET'])
def project_status():
    """Check if a generated project exists."""
    project_path = get_project_root()
    exists = project_path.exists() and any(project_path.iterdir())
    
    file_count = 0
    if exists:
        file_count = sum(1 for _ in project_path.rglob('*') if _.is_file())
    
    return jsonify({
        'exists': exists,
        'file_count': file_count,
        'project_folder': project_path.name if exists else None
    })


if __name__ == '__main__':
    print("🚀 Coder Buddy Web Interface running at http://127.0.0.1:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)
