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


async function handleResetPassword(event) {
  event.preventDefault();

  const messageEl = document.getElementById('message');
  const updateBtn = document.getElementById('update-btn');
  const newPassword = document.getElementById('newPassword').value;
  const confirmPassword = document.getElementById('confirmPassword').value;

  messageEl.textContent = '';

  if (newPassword !== confirmPassword) {
    messageEl.style.color = 'red';
    messageEl.textContent = 'Passwords do not match.';
    return;
  }

  // Extract the UUID from the end of /password/resetpassword/:id
  const resetId = window.location.pathname.split('/').pop();

  updateBtn.disabled = true;
  updateBtn.textContent = 'UPDATING...';

  try {
    const response = await axios.post(
      `http://localhost:3000/password/updatepassword/${resetId}`,
      { newPassword }
    );

    if (response.status === 200) {
      messageEl.style.color = 'green';
      messageEl.textContent = response.data.message || 'Password updated! Redirecting to login...';

      setTimeout(() => {
        window.location.href = '/login';
      }, 1500);
    }
  } catch (err) {
    messageEl.style.color = 'red';
    messageEl.textContent = err.response?.data?.message || 'Reset link is invalid or expired.';
  } finally {
    updateBtn.disabled = false;
    updateBtn.textContent = 'UPDATE PASSWORD';
  }
}
