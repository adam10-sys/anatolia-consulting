# app.py — serveur Flask minimal pour Anatolia Consulting
from flask import Flask, render_template, request, jsonify, send_from_directory
import os

app = Flask(__name__, static_folder='.', template_folder='.')

@app.route('/')
def home():
    return send_from_directory('.', 'index.html')

@app.route('/<page>.html')
def page(page):
    allowed = {'sante', 'dentaire', 'business', 'cargo', 'etudes', 'tourisme'}
    if page in allowed and os.path.exists(f'{page}.html'):
        return send_from_directory('.', f'{page}.html')
    return send_from_directory('.', 'index.html'), 404

@app.route('/api/contact', methods=['POST'])
def contact():
    """Endpoint basique pour un futur formulaire de contact."""
    data = request.get_json(silent=True) or {}
    name = data.get('name', '').strip()
    email = data.get('email', '').strip()
    message = data.get('message', '').strip()

    if not name or not email or not message:
        return jsonify({'ok': False, 'error': 'Champs manquants'}), 400

    # Ici : enregistrer en base, envoyer un email, etc.
    print(f"[CONTACT] {name} <{email}> : {message}")

    return jsonify({'ok': True, 'message': 'Message reçu'}), 200

if __name__ == '__main__':
    app.run(debug=True, port=5000)