class FileSystemService {
  constructor() {
    this.fileHandle = null;
    this.directoryHandle = null;
    this.isSupported = 'showDirectoryPicker' in window;
    this.loadDirectoryFromStorage();
  }

  // Load directory handle from storage if available
  async loadDirectoryFromStorage() {
    try {
      const savedHandle = localStorage.getItem('keeperDirectoryHandle');
      if (savedHandle) {
        const handleData = JSON.parse(savedHandle);
        // Note: We can't fully restore the handle due to security restrictions,
        // but we can store the directory name for UI purposes
        this.directoryName = handleData.name;
      }
    } catch (error) {
      console.warn('Could not load directory from storage:', error);
    }
  }

  // Check if File System Access API is supported
  isFileSystemSupported() {
    return this.isSupported;
  }

  // Request permission to access a directory
  async requestDirectoryAccess() {
    try {
      if (!this.isSupported) {
        throw new Error('File System Access API not supported in this browser');
      }

      this.directoryHandle = await window.showDirectoryPicker({
        mode: 'readwrite',
        startIn: 'desktop'
      });

      // Store the directory handle for future use
      localStorage.setItem('keeperDirectoryHandle', JSON.stringify({
        name: this.directoryHandle.name,
        timestamp: Date.now()
      }));

      this.directoryName = this.directoryHandle.name;

      return {
        success: true,
        directory: this.directoryHandle.name
      };
    } catch (error) {
      console.error('Error accessing directory:', error);
      
      // Handle specific error cases
      if (error.name === 'AbortError') {
        return {
          success: false,
          error: 'Directory selection was cancelled'
        };
      } else if (error.name === 'NotAllowedError') {
        return {
          success: false,
          error: 'Permission to access directory was denied'
        };
      } else {
        return {
          success: false,
          error: error.message || 'Failed to access directory'
        };
      }
    }
  }

  // Save data to a TXT file in the selected directory
  async saveData(data, filename = 'keeper_notes.txt') {
    try {
      if (!this.directoryHandle) {
        throw new Error('No directory selected. Please select a directory first.');
      }

      const fileHandle = await this.directoryHandle.getFileHandle(filename, { create: true });
      const writable = await fileHandle.createWritable();
      
      const txtData = this.convertDataToTxt(data);
      await writable.write(txtData);
      await writable.close();

      console.log(`Notes saved successfully to ${filename} in ${this.directoryHandle.name}`);

      return {
        success: true,
        message: `Notes saved to ${filename}`,
        filename: filename,
        directory: this.directoryHandle.name
      };
    } catch (error) {
      console.error('Error saving data:', error);
      return {
        success: false,
        error: error.message || 'Failed to save notes'
      };
    }
  }

  // Load data from a TXT file in the selected directory
  async loadData(filename = 'keeper_notes.txt') {
    try {
      if (!this.directoryHandle) {
        throw new Error('No directory selected');
      }

      const fileHandle = await this.directoryHandle.getFileHandle(filename);
      const file = await fileHandle.getFile();
      const contents = await file.text();
      
      const loadedData = this.convertTxtToData(contents);
      
      // Ensure generalNotes exists for backward compatibility
      if (!loadedData.generalNotes) {
        loadedData.generalNotes = [];
      }
      
      console.log(`Notes loaded successfully from ${filename}`);

      return {
        success: true,
        data: loadedData,
        filename: filename,
        directory: this.directoryHandle.name
      };
    } catch (error) {
      console.error('Error loading data:', error);
      
      if (error.name === 'NotFoundError') {
        return {
          success: false,
          error: 'No notes file found in the selected directory'
        };
      } else {
        return {
          success: false,
          error: error.message || 'Failed to load notes'
        };
      }
    }
  }

  // Export individual notes as separate files
  async exportNotes(data) {
    try {
      if (!this.directoryHandle) {
        throw new Error('No directory selected');
      }

      const results = [];
      
      for (const folder of data.folders) {
        // Create folder directory
        const folderHandle = await this.directoryHandle.getDirectoryHandle(folder.name, { create: true });
        
        for (const note of folder.notes) {
          const filename = `${note.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.txt`;
          const fileHandle = await folderHandle.getFileHandle(filename, { create: true });
          const writable = await fileHandle.createWritable();
          
          const content = `${note.title}\n\n${note.content}`;
          await writable.write(content);
          await writable.close();
          
          results.push({
            folder: folder.name,
            note: note.title,
            filename: filename
          });
        }
      }

      return {
        success: true,
        message: `Exported ${results.length} notes`,
        results: results
      };
    } catch (error) {
      console.error('Error exporting notes:', error);
      return {
        success: false,
        error: error.message || 'Failed to export notes'
      };
    }
  }

  // Fallback: Download data as TXT file
  downloadData(data, filename = 'keeper_notes.txt') {
    try {
      const txtData = this.convertDataToTxt(data);
      const blob = new Blob([txtData], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      return {
        success: true,
        message: `Notes downloaded as ${filename}`
      };
    } catch (error) {
      console.error('Error downloading data:', error);
      return {
        success: false,
        error: error.message || 'Failed to download notes'
      };
    }
  }

  // Fallback: Import data from uploaded file
  async importFromFile(file) {
    try {
      const text = await file.text();
      const importedData = this.convertTxtToData(text);
      
      // Return the imported data structure for merging in the Settings component
      return {
        success: true,
        data: importedData,
        importedCount: (importedData.generalNotes ? importedData.generalNotes.length : 0) + 
                      (importedData.folders ? importedData.folders.reduce((total, folder) => total + folder.notes.length, 0) : 0)
      };
    } catch (error) {
      console.error('Error importing file:', error);
      return {
        success: false,
        error: error.message || 'Failed to import file'
      };
    }
  }

  // Convert data structure to TXT format
  convertDataToTxt(data) {
    let txt = 'KEEPER NOTES BACKUP\n';
    txt += '==================\n\n';
    txt += `Generated: ${new Date().toLocaleString()}\n`;
    txt += `Version: 1.0\n\n`;

    // Handle general notes first
    if (data.generalNotes && data.generalNotes.length > 0) {
      txt += 'GENERAL NOTES\n';
      txt += '=============\n\n';
      
      for (let i = 0; i < data.generalNotes.length; i++) {
        const note = data.generalNotes[i];
        txt += `NOTE ${i + 1}: ${note.title}\n`;
        txt += '-'.repeat(note.title.length + 8) + '\n\n';
        txt += `${note.content}\n\n`;
        txt += '---\n\n';
      }
      txt += '\n';
    }

    // Handle folders
    if (data.folders && data.folders.length > 0) {
      for (const folder of data.folders) {
        txt += `FOLDER: ${folder.name}\n`;
        txt += '='.repeat(folder.name.length + 8) + '\n\n';
        
        if (folder.notes && folder.notes.length > 0) {
          for (let i = 0; i < folder.notes.length; i++) {
            const note = folder.notes[i];
            txt += `NOTE ${i + 1}: ${note.title}\n`;
            txt += '-'.repeat(note.title.length + 8) + '\n\n';
            txt += `${note.content}\n\n`;
            txt += '---\n\n';
          }
        } else {
          txt += '(No notes in this folder)\n\n';
        }
        txt += '\n';
      }
    }

    if ((!data.folders || data.folders.length === 0) && (!data.generalNotes || data.generalNotes.length === 0)) {
      txt += '(No folders or notes found)\n';
    }

    return txt;
  }

  // Convert TXT format back to data structure
  convertTxtToData(txt) {
    console.log('Converting TXT to data:', txt.substring(0, 200) + '...');
    const data = { folders: [], generalNotes: [] };
    const lines = txt.split('\n');
    
    let currentFolder = null;
    let currentNote = null;
    let inNoteContent = false;
    let noteContent = [];
    let inGeneralNotes = false;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      // Skip empty lines and headers
      if (!line || line.startsWith('KEEPER NOTES BACKUP') || 
          line.startsWith('==================') || 
          line.startsWith('Generated:') ||
          line.startsWith('Version:')) {
        continue;
      }
      
      // Check for general notes section
      if (line === 'GENERAL NOTES') {
        console.log('Found GENERAL NOTES section');
        inGeneralNotes = true;
        currentFolder = null;
        continue;
      }
      
      // Check for folder
      if (line.startsWith('FOLDER:')) {
        // Save previous note if exists
        if (currentNote && noteContent.length > 0) {
          currentNote.content = noteContent.join('\n').trim();
          if (inGeneralNotes) {
            data.generalNotes.push(currentNote);
          } else if (currentFolder) {
            currentFolder.notes.push(currentNote);
          }
          currentNote = null;
          noteContent = [];
          inNoteContent = false;
        }
        
        inGeneralNotes = false;
        const folderName = line.substring(7).trim();
        console.log('Found folder:', folderName);
        currentFolder = { name: folderName, notes: [] };
        data.folders.push(currentFolder);
        continue;
      }
      
      // Check for note
      if (line.startsWith('NOTE') && line.includes(':')) {
        // Save previous note if exists
        if (currentNote && noteContent.length > 0) {
          currentNote.content = noteContent.join('\n').trim();
          if (inGeneralNotes) {
            data.generalNotes.push(currentNote);
          } else if (currentFolder) {
            currentFolder.notes.push(currentNote);
          }
        }
        
        const noteTitle = line.substring(line.indexOf(':') + 1).trim();
        console.log('Found note:', noteTitle);
        currentNote = { title: noteTitle, content: '' };
        noteContent = [];
        inNoteContent = false;
        continue;
      }
      
      // Check for note content start (after title separator)
      if (line.startsWith('-') && currentNote) {
        inNoteContent = true;
        continue;
      }
      
      // Check for note end
      if (line === '---' && currentNote) {
        if (noteContent.length > 0) {
          currentNote.content = noteContent.join('\n').trim();
          if (inGeneralNotes) {
            data.generalNotes.push(currentNote);
          } else if (currentFolder) {
            currentFolder.notes.push(currentNote);
          }
          currentNote = null;
          noteContent = [];
          inNoteContent = false;
        }
        continue;
      }
      
      // Collect note content
      if (inNoteContent && currentNote) {
        noteContent.push(lines[i]); // Use original line to preserve formatting
      }
    }
    
    // Save last note if exists
    if (currentNote && noteContent.length > 0) {
      currentNote.content = noteContent.join('\n').trim();
      if (inGeneralNotes) {
        data.generalNotes.push(currentNote);
      } else if (currentFolder) {
        currentFolder.notes.push(currentNote);
      }
    }
    
    console.log('Converted data:', data);
    return data;
  }

  // Get the current directory name
  getCurrentDirectory() {
    return this.directoryName || (this.directoryHandle ? this.directoryHandle.name : null);
  }

  // Check if we have directory access
  hasDirectoryAccess() {
    return this.directoryHandle !== null;
  }

  // Clear directory access (for testing or resetting)
  clearDirectoryAccess() {
    this.directoryHandle = null;
    this.directoryName = null;
    localStorage.removeItem('keeperDirectoryHandle');
  }
}

const fileSystemService = new FileSystemService();
export default fileSystemService; 