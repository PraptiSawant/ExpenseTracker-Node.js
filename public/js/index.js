async function handleSignup(event) {
  event.preventDefault(); // Prevents page reload

  const signupDetails = {
    name: event.target.name.value,
    email: event.target.email.value,
    password: event.target.password.value
  };

  try {
    const response = await axios.post('http://localhost:3000/user/signup', signupDetails);
    
    if (response.status === 201) {
      alert('Signup successful!');
      window.location.href = 'login.html';
    }
  } catch (err) {
    console.error(err);
    alert(err.response?.data?.message || 'Something went wrong during signup.');
  }
}
