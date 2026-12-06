async function handleForgotPassword(event) {
  event.preventDefault();

  const messageEl = document.getElementById('message');
  const resetBtn = document.getElementById('reset-btn');
  const email = event.target.email.value.trim();

  messageEl.textContent = '';
  resetBtn.disabled = true;
  resetBtn.textContent = 'SENDING...';

  try {
    const response = await axios.post('http://localhost:3000/password/forgotpassword', {
      email: email
    });

    if (response.status === 200) {
      messageEl.style.color = 'green';
      messageEl.textContent = response.data.message;
      event.target.reset();
    }
  } catch (err) {
    messageEl.style.color = 'red';
    messageEl.textContent = err.response?.data?.message || 'Something went wrong. Please try again.';
  } finally {
    resetBtn.disabled = false;
    resetBtn.textContent = 'SEND RESET LINK';
  }
}
