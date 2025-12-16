from flask import Flask, render_template, request, jsonify, Response, send_file
import sys
import json
import traceback
import zipfile
import io
import os
from pathlib import Path

from agent.graph import agent

app = Flask(__name__, static_folder='static', template_folder='templates')

# Path to generated projects
GENERATED_PROJECT_PATH = Path(__file__).parent / "generated_project"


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
            
            response = {
                'success': True,
                'project': {
                    'name': plan.name,
                    'description': plan.description,
                    'techstack': plan.techstack,
                    'features': plan.features,
                    'files': [{'path': f.path, 'purpose': f.purpose} for f in plan.files]
                },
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
        if not GENERATED_PROJECT_PATH.exists():
            return jsonify({'error': 'No generated project found'}), 404
        
        # Create a ZIP file in memory
        memory_file = io.BytesIO()
        
        with zipfile.ZipFile(memory_file, 'w', zipfile.ZIP_DEFLATED) as zf:
            for root, dirs, files in os.walk(GENERATED_PROJECT_PATH):
                for file in files:
                    file_path = Path(root) / file
                    arcname = file_path.relative_to(GENERATED_PROJECT_PATH)
                    zf.write(file_path, arcname)
        
        memory_file.seek(0)
        
        return send_file(
            memory_file,
            mimetype='application/zip',
            as_attachment=True,
            download_name='generated_project.zip'
        )
        
    except Exception as e:
        traceback.print_exc()
        return jsonify({
            'success': False,
            'error': str(e)
        }), 500


@app.route('/api/project-status', methods=['GET'])
def project_status():
    """Check if a generated project exists."""
    exists = GENERATED_PROJECT_PATH.exists() and any(GENERATED_PROJECT_PATH.iterdir())
    
    file_count = 0
    if exists:
        file_count = sum(1 for _ in GENERATED_PROJECT_PATH.rglob('*') if _.is_file())
    
    return jsonify({
        'exists': exists,
        'file_count': file_count
    })


if __name__ == '__main__':
    print("🚀 Coder Buddy Web Interface running at http://127.0.0.1:5000")
    app.run(debug=True, host='0.0.0.0', port=5000)
