# 📝 Flask Notes CRUD App

A simple Notes CRUD (Create, Read, Update, Delete) application built using **Python** and **Flask** as a learning project to understand REST APIs and CRUD operations.

## Features

- ➕ Create a new note
- 📖 View all notes
- ✏️ Update an existing note
- 🗑️ Delete a note
- 🌐 Simple HTML, CSS, and JavaScript frontend
- 🔄 RESTful API implementation with Flask

## Tech Stack

- Python
- Flask
- HTML
- CSS
- JavaScript

## Project Structure

```
Notes_crud/
│── app.py
│── requirements.txt
│── Procfile
│── README.md
│── templates/
│   └── index.html
```

## Installation

1. Clone the repository

```bash
git clone https://github.com/your-username/Notes_crud.git
```

2. Navigate to the project

```bash
cd Notes_crud
```

3. Install dependencies

```bash
pip install -r requirements.txt
```

4. Run the Flask application

```bash
python app.py
```

5. Open your browser and visit

```
http://127.0.0.1:5000
```

## API Endpoints

| Method | Endpoint | Description |
|---------|----------|-------------|
| GET | `/notes` | Get all notes |
| GET | `/notes/<id>` | Get a note by ID |
| POST | `/notes` | Create a new note |
| PUT | `/notes/<id>` | Update a note |
| DELETE | `/notes/<id>` | Delete a note |

## Note

This project stores data in memory using a Python list. The data is lost whenever the server restarts. It is intended for learning Flask CRUD operations and REST API fundamentals.

## License

This project is licensed under the MIT License.
