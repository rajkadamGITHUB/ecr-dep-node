document.addEventListener('DOMContentLoaded', () => {
  const qaForm = document.getElementById('qaForm');
  const qaContainer = document.getElementById('qaContainer');

  // Fetch and display existing Q&A items
  const fetchQA = async () => {
    try {
      const res = await fetch('/api/qa');
      const data = await res.json();
      
      if (data.length === 0) {
        qaContainer.innerHTML = `<p class="text-muted">No entries found. Be the first to ask!</p>`;
        return;
      }

      qaContainer.innerHTML = data.map(item => `
        <div class="qa-card">
          <div class="qa-question"><strong>Q:</strong> ${escapeHTML(item.question)}</div>
          <div class="qa-answer"><strong>A:</strong> ${escapeHTML(item.answer)}</div>
        </div>
      `).join('');
    } catch (err) {
      qaContainer.innerHTML = `<p class="error">Failed to connect to backend server.</p>`;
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
        fetchQA(); // Refresh the list
      }
    } catch (err) {
      alert('Error saving data.');
    }
  });

  // Security Helper to prevent Cross-Site Scripting (XSS)
  function escapeHTML(str) {
    return str.replace(/[&<>'"]/g, 
      tag => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[tag] || tag)
    );
  }

  fetchQA();
});