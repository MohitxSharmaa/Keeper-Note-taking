# Keeper - React Note Taking App

A modern, responsive note-taking application built with React that allows you to organize your notes into folders.

## Features

- **Folder Organization**: Create and manage folders to organize your notes
- **Note Creation & Editing**: Create, edit, and save notes with titles and content
- **Dark/Light Theme**: Toggle between dark and light themes
- **Responsive Design**: Works on desktop and mobile devices
- **Local Storage**: All data is saved locally in your browser
- **Modern UI**: Clean, intuitive interface with smooth animations

## Getting Started

### Prerequisites

- Node.js (version 14 or higher)
- npm (comes with Node.js)

### Installation

1. Navigate to the project directory:
   ```bash
   cd keeper-react
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

4. Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

## Usage

1. **Create a Folder**: Click the "+ Add Folder" button in the sidebar
2. **Select a Folder**: Click on any folder in the sidebar to view its notes
3. **Add a Note**: Click the "+ Add Note" button or the floating action button (+)
4. **Edit a Note**: Double-click on any note to edit it
5. **Toggle Theme**: Click the moon/sun icon in the navbar to switch themes
6. **Toggle Sidebar**: Click the hamburger menu to show/hide the sidebar

## Project Structure

```
keeper-react/
├── public/
│   └── index.html
├── src/
│   ├── components/
│   │   ├── Navbar.js
│   │   ├── Sidebar.js
│   │   ├── MainContent.js
│   │   └── NoteEditor.js
│   ├── App.js
│   ├── App.css
│   ├── index.js
│   └── index.css
├── package.json
└── README.md
```

## Technologies Used

- **React 18**: Modern React with hooks
- **CSS3**: Custom styling with dark/light theme support
- **Local Storage**: For data persistence
- **Google Fonts**: Inter font family

## Data Structure

The app stores data in the following format:

```javascript
{
  folders: [
    {
      name: "Folder Name",
      notes: [
        {
          title: "Note Title",
          content: "Note content..."
        }
      ]
    }
  ]
}
```

## Available Scripts

- `npm start`: Runs the app in development mode
- `npm build`: Builds the app for production
- `npm test`: Launches the test runner
- `npm eject`: Ejects from Create React App (not recommended)

## Browser Support

- Chrome (recommended)
- Firefox
- Safari
- Edge

## License

This project is open source and available under the MIT License. 