// Supabase Configuration
const SUPABASE_URL = 'https://hbrjbucpejapmvolzhda.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhicmpidWNwZWphcG12b2x6aGRhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzE1ODg0NjMsImV4cCI6MjA4NzE2NDQ2M30.0n_GIO32i5nvwV_8S4_bD499ivom5b1w1RBw2fce77k';

// Login credentials
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = 'admin123';

// Global variables
var supabaseClient;
var isAuthenticated = false;

// Wait for page to fully load
window.addEventListener('DOMContentLoaded', function() {
    console.log('=== NoteVault Started ===');
    
    // Initialize Supabase
    try {
        supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
        console.log('✓ Supabase connected');
    } catch (error) {
        console.error('✗ Supabase error:', error);
        alert('Database connection failed. Please refresh the page.');
        return;
    }

    // Get all DOM elements
    var loginContainer = document.getElementById('loginContainer');
    var mainApp = document.getElementById('mainApp');
    var loginForm = document.getElementById('loginForm');
    var usernameInput = document.getElementById('username');
    var passwordInput = document.getElementById('password');
    var loginError = document.getElementById('loginError');
    var logoutBtn = document.getElementById('logoutBtn');
    var noteInput = document.getElementById('noteInput');
    var addNoteBtn = document.getElementById('addNoteBtn');
    
    console.log('✓ DOM elements loaded');

    // Check if already logged in
    var savedLogin = sessionStorage.getItem('noteVaultLoggedIn');
    if (savedLogin === 'yes') {
        console.log('Already logged in');
        showApp();
        return;
    }

    // Handle login form submission
    loginForm.addEventListener('submit', function(event) {
        event.preventDefault();
        console.log('=== Login Attempt ===');
        
        var enteredUsername = usernameInput.value.trim();
        var enteredPassword = passwordInput.value;
        
        console.log('Username entered: "' + enteredUsername + '"');
        console.log('Password entered: "' + enteredPassword + '"');
        console.log('Expected username: "' + ADMIN_USERNAME + '"');
        console.log('Expected password: "' + ADMIN_PASSWORD + '"');
        
        if (enteredUsername === ADMIN_USERNAME && enteredPassword === ADMIN_PASSWORD) {
            console.log('✓ LOGIN SUCCESS!');
            sessionStorage.setItem('noteVaultLoggedIn', 'yes');
            isAuthenticated = true;
            loginError.style.display = 'none';
            showApp();
        } else {
            console.log('✗ LOGIN FAILED!');
            loginError.style.display = 'block';
            passwordInput.value = '';
        }
    });

    // Handle logout
    logoutBtn.addEventListener('click', function() {
        console.log('Logging out...');
        sessionStorage.removeItem('noteVaultLoggedIn');
        isAuthenticated = false;
        mainApp.style.display = 'none';
        loginContainer.style.display = 'flex';
        usernameInput.value = '';
        passwordInput.value = '';
        loginError.style.display = 'none';
    });

    // Handle add note button
    addNoteBtn.addEventListener('click', function() {
        addNewNote();
    });

    // Handle Ctrl+Enter in textarea
    noteInput.addEventListener('keydown', function(event) {
        if (event.ctrlKey && event.key === 'Enter') {
            addNewNote();
        }
    });

    // Show main app after login
    function showApp() {
        console.log('Showing main app...');
        loginContainer.style.display = 'none';
        mainApp.style.display = 'block';
        loadAllNotes();
    }

    // Load all notes from database
    function loadAllNotes() {
        console.log('=== Loading Notes ===');
        
        var loadingIndicator = document.getElementById('loadingIndicator');
        var notesContainer = document.getElementById('notesContainer');
        var emptyState = document.getElementById('emptyState');
        
        loadingIndicator.style.display = 'block';
        notesContainer.innerHTML = '';
        emptyState.style.display = 'none';

        supabaseClient
            .from('notes')
            .select('*')
            .order('created_at', { ascending: false })
            .then(function(response) {
                loadingIndicator.style.display = 'none';
                
                if (response.error) {
                    console.error('✗ Error loading notes:', response.error);
                    alert('Failed to load notes: ' + response.error.message);
                    return;
                }

                var notes = response.data;
                console.log('✓ Loaded ' + notes.length + ' notes');

                if (notes && notes.length > 0) {
                    showNotes(notes);
                } else {
                    emptyState.style.display = 'block';
                }
            })
            .catch(function(error) {
                console.error('✗ Unexpected error:', error);
                loadingIndicator.style.display = 'none';
                alert('Error loading notes: ' + error.message);
            });
    }

    // Display notes in the UI
    function showNotes(notes) {
        var notesContainer = document.getElementById('notesContainer');
        notesContainer.innerHTML = '';

        notes.forEach(function(note) {
            var card = buildNoteCard(note);
            notesContainer.appendChild(card);
        });
    }

    // Build a single note card
    function buildNoteCard(note) {
        var card = document.createElement('div');
        card.className = 'note-card';

        var content = document.createElement('div');
        content.className = 'note-content';
        content.textContent = note.content;

        var footer = document.createElement('div');
        footer.className = 'note-footer';

        var dateSpan = document.createElement('span');
        dateSpan.className = 'note-date';
        dateSpan.textContent = formatDateTime(note.created_at);

        var deleteButton = document.createElement('button');
        deleteButton.className = 'btn-delete';
        deleteButton.textContent = '🗑️ Delete';
        deleteButton.onclick = function() {
            removeNote(note.id);
        };

        footer.appendChild(dateSpan);
        footer.appendChild(deleteButton);
        card.appendChild(content);
        card.appendChild(footer);

        return card;
    }

    // Add a new note
    function addNewNote() {
        console.log('=== Adding Note ===');
        
        var content = noteInput.value.trim();

        if (!content) {
            alert('Please enter a note!');
            return;
        }

        console.log('Note content: ' + content);

        supabaseClient
            .from('notes')
            .insert([{ content: content }])
            .select()
            .then(function(response) {
                if (response.error) {
                    console.error('✗ Error adding note:', response.error);
                    alert('Failed to add note: ' + response.error.message + '\n\nPlease check:\n1. Table "notes" exists in Supabase\n2. RLS is disabled\n3. API keys are correct');
                    return;
                }

                console.log('✓ Note added successfully');
                noteInput.value = '';
                loadAllNotes();
            })
            .catch(function(error) {
                console.error('✗ Unexpected error:', error);
                alert('Error: ' + error.message);
            });
    }

    // Delete a note
    function removeNote(noteId) {
        if (!confirm('Are you sure you want to delete this note?')) {
            return;
        }

        console.log('=== Deleting Note ID: ' + noteId + ' ===');

        supabaseClient
            .from('notes')
            .delete()
            .eq('id', noteId)
            .then(function(response) {
                if (response.error) {
                    console.error('✗ Error deleting note:', response.error);
                    alert('Failed to delete note: ' + response.error.message);
                    return;
                }

                console.log('✓ Note deleted');
                loadAllNotes();
            })
            .catch(function(error) {
                console.error('✗ Unexpected error:', error);
                alert('Error: ' + error.message);
            });
    }

    // Format date and time
    function formatDateTime(dateString) {
        var date = new Date(dateString);
        var options = {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return date.toLocaleDateString('en-US', options);
    }

    console.log('✓ All event listeners attached');
});
