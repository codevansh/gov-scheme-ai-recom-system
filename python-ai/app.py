from flask import Flask, request, jsonify
from flask_cors import CORS
import spacy

app = Flask(__name__)
CORS(app)

# Load NLP model
nlp = spacy.load("en_core_web_sm")

# Mock schemes database
SCHEMES = [
    {
        "schemeId": "s1",
        "schemeName": "PM-Kisan",
        "tags": ["farmer", "crop", "agriculture", "seeds"]
    },
    {
        "schemeId": "s2",
        "schemeName": "Skill India",
        "tags": ["learn", "training", "job", "skill"]
    }
]

@app.route('/api/ai/recommend', methods=['POST'])
def recommend():

    data = request.get_json()

    if not data or "query" not in data:
        return jsonify({
            "success": False,
            "message": "Query is required"
        }), 400

    query = data["query"].lower()

    # NLP processing
    doc = nlp(query)

    keywords = [
        token.lemma_
        for token in doc
        if not token.is_stop and not token.is_punct
    ]

    results = []

    for scheme in SCHEMES:
        if any(k in scheme["tags"] for k in keywords):

            results.append({
                "schemeId": scheme["schemeId"],
                "schemeName": scheme["schemeName"],
                "reason": f"Matched keywords: {', '.join(keywords)}",
                "match_score": "90%"
            })

    return jsonify({
        "success": True,
        "results": results,
        "justification": f"Keywords matched: {', '.join(keywords)}"
    })


if __name__ == "__main__":
    app.run(port=5002, debug=True)