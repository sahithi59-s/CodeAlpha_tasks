import spacy
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import streamlit as st

# Load SpaCy model
nlp = spacy.load("en_core_web_sm")

# FAQ dataset (you can expand this list)
faqs = [
    {"question": "How do I reset my password?", "answer": "Click on 'Forgot Password' at login and follow the instructions."},
    {"question": "What is the refund policy?", "answer": "Refunds are available within 30 days of purchase."},
    {"question": "How can I contact support?", "answer": "You can email support@example.com or call +1-800-555-1234."},
    {"question": "Do you offer international shipping?", "answer": "Yes, we ship to most countries worldwide."}
]

# Preprocessing function
def preprocess(text):
    doc = nlp(text.lower())
    tokens = [token.lemma_ for token in doc if not token.is_stop and token.is_alpha]
    return " ".join(tokens)

# Prepare FAQ vectors
faq_questions = [preprocess(f["question"]) for f in faqs]
vectorizer = TfidfVectorizer()
faq_vectors = vectorizer.fit_transform(faq_questions)

# Function to get best answer
def get_best_answer(user_query):
    user_vec = vectorizer.transform([preprocess(user_query)])
    similarities = cosine_similarity(user_vec, faq_vectors)
    best_match = similarities.argmax()
    return faqs[best_match]["answer"]

# Streamlit UI
st.title("FAQ Chatbot 🤖")
st.write("Ask me a question and I'll try to answer!")

# Chat history
if "history" not in st.session_state:
    st.session_state["history"] = []

user_input = st.text_input("Your question:")
if user_input:
    response = get_best_answer(user_input)
    st.session_state["history"].append(("You", user_input))
    st.session_state["history"].append(("Bot", response))

# Display chat history
for speaker, text in st.session_state["history"]:
    if speaker == "You":
        st.markdown(f"**You:** {text}")
    else:
        st.markdown(f"**Bot:** {text}")
