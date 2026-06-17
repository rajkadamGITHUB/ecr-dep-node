document.addEventListener('DOMContentLoaded', () => {
  const qaForm = document.getElementById('qaForm');
  const qaContainer = document.getElementById('qaContainer');
  const clearBtn = document.getElementById('clearBtn');
  const searchInput = document.getElementById('searchInput');
  
  // Custom Modal Elements
  const confirmModal = document.getElementById('confirmModal');
  const cancelClearBtn = document.getElementById('cancelClearBtn');
  const confirmClearBtn = document.getElementById('confirmClearBtn');

  // Professional Toast Notification System
  const showToast = (message, isError = false) => {
    const toast = document.createElement('div');
    toast.className = `toast ${isError ? 'error' : ''}`;
    toast.innerText = message;
    document.body.appendChild(toast);
    
    setTimeout(() => toast.classList.add('show'), 10);
    setTimeout(() => {
      toast.classList.remove('show');
      setTimeout(() => toast.remove(), 300);
    }, 3000);
  };

  // Fetch and display existing Q&A items (supports search)
  const fetchQA = async (searchQuery = '') => {
    try {
      const url = searchQuery ? `/api/qa?search=${encodeURIComponent(searchQuery)}` : '/api/qa';
      const res = await fetch(url);
      const data = await res.json();
      
      if (data.length === 0) {
        qaContainer.innerHTML = `<p class="text-muted">No entries found.</p>`;
        return;
      }

      qaContainer.innerHTML = data.map(item => `
        <div class="qa-card">
          <div class="qa-question"><strong>Q:</strong> ${escapeHTML(item.question)}</div>
          <div class="qa-answer"><strong>A:</strong> ${escapeHTML(item.answer)}</div>
          <div class="qa-footer">
            <span class="timestamp">${new Date(item.created_at).toLocaleDateString()}</span>
            <button class="upvote-btn" onclick="upvote(${item.id})">
              ▲ Upvote (${item.upvotes || 0})
            </button>
          </div>
        </div>
      `).join('');
    } catch (err) {
      qaContainer.innerHTML = `<p class="error">Failed to connect to backend.</p>`;
    }
  };

  // Handle Form Submission
  qaForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const question = document.getElementById('question').value;
    const answer = document.getElementById('answer').value;

    try {
      const res = await fetch('/api/qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question, answer })
      });

      if (res.ok) {
        qaForm.reset();
        fetchQA(searchInput.value);
        showToast('Knowledge successfully added!');
      }
    } catch (err) {
      showToast('Error saving data.', true);
    }
  });

  // Handle Live Search (Triggers as you type)
  searchInput.addEventListener('input', (e) => {
    fetchQA(e.target.value);
  });

  // Handle Upvoting (Attached to window so inline onclick works)
  window.upvote = async (id) => {
    try {
      const res = await fetch(`/api/qa/${id}/upvote`, { method: 'PUT' });
      if (res.ok) fetchQA(searchInput.value); // Refresh list to sort by new upvotes
    } catch (err) {
      showToast('Error upvoting.', true);
    }
  };

  // --- POPUP MODAL LOGIC (ZERO SERVER INTERACTION ON CLICK) ---

  // 1. Instantly show the popup in the UI when "Clear Feed" is clicked
  clearBtn.addEventListener('click', (e) => {
    e.preventDefault(); // Stop any default form action
    confirmModal.classList.remove('hidden');
  });

  // 2. Instantly hide the popup if they click "Cancel"
  cancelClearBtn.addEventListener('click', (e) => {
    e.preventDefault();
    confirmModal.classList.add('hidden');
  });

  // 3. Only connect to the server when they click "Yes, Clear Feed" inside the popup
  confirmClearBtn.addEventListener('click', async (e) => {
    e.preventDefault();
    confirmModal.classList.add('hidden'); // Hide the window instantly
    
    try {
      const res = await fetch('/api/qa', { method: 'DELETE' });
      if (res.ok) {
        fetchQA(); // Refresh the feed UI to show it's empty
        showToast('Database feed cleared successfully.');
      }
    } catch (err) {
      showToast('Error clearing feed.', true);
    }
  });

  // Security Helper
  function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
  }

  fetchQA();
});