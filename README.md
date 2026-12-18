🌿 Interactive To-Do List with LocalStorage

A simple, modern, and responsive To-Do List web application built using HTML, CSS, and JavaScript.

This application helps users organize their daily activities by adding, completing, deleting, and filtering tasks. It uses browser LocalStorage to save tasks even after refreshing the page.

✨ Features

- Add new tasks
- Mark tasks as completed
- Undo completed tasks
- Delete individual tasks
- Filter tasks (All, Active, Done)
- Clear all completed tasks
- Display total, active, and completed task counts
- Prevent empty task entries
- Automatically save tasks using LocalStorage
- Retain tasks after refreshing the browser
- Responsive design for desktop, tablet, and mobile

🎨 Colour Theme

Sage Green + Ivory

- Primary Sage Green: #78917B
- Background Ivory: #F5F3E9
- Soft Beige: #D9CBB5
- Card White: #FFFFFF
- Dark Text: #344638

🛠️ Technologies Used

- HTML5
- CSS3
- JavaScript
- DOM Manipulation
- Event Listeners
- Browser LocalStorage
- JSON

📂 Project Structure

todo-list-project/
│
├── index.html
├── style.css
├── app.js
└── README.md

💾 Data Persistence

The application uses browser LocalStorage to store task information.

- JSON.stringify() converts task data into a string.
- JSON.parse() retrieves the stored task data.
- Tasks remain available after refreshing the browser.

Each browser maintains its own separate task data.

🚀 How to Run

1. Clone or download this repository.
2. Open the project folder in VS Code.
3. Open index.html using Live Server.
4. Start adding and managing your daily tasks.

🌐 Live Demo

Live Website:https://swetha795.github.io/interactive-todo-list/

👩‍💻 Author

Developed as part of Project 02 – Full Stack Web Development.

📌 Project Objective

To understand JavaScript DOM manipulation, event handling, array-based state management, and browser LocalStorage through a practical task management application.
