const axios = require('axios');
const test = async () => {
    try {
        const res = await axios.post('http://localhost:4000/api/auth/login', { username: 'vish', password: '123' });
        console.log('SUCCESS:', res.data);
    } catch (err) {
        console.log('FAILED:', err.response?.data || err.message);
    }
};
test();
