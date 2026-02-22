const express = require('express');
const cors = require('cors'); // IMPORTĂ CORS
const { createClient } = require('@supabase/supabase-js');

const app = express();

// CONFIGURARE CORS: Permite site-ului tău să acceseze serverul
app.use(cors({
    origin: '*' // Permite accesul de oriunde (inclusiv local și Netlify)
}));

app.use(express.json({ limit: '10mb' }));

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);

app.post('/login', async (req, res) => {
    try {
        const { password } = req.body;
        const { data, error } = await supabase.from('db_state').select('*').eq('id', 1).single();
        
        if (error) throw error;

        let role = null;
        if (password === process.env.ADMIN_PASSWORD) {
            role = "Admin";
        } else {
            const user = data.users.find(u => u.pass === password);
            if (user) role = user.role;
        }

        if (role) {
            res.json({ role, state: data });
        } else {
            res.status(401).json({ error: 'Parola gresita' });
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

app.post('/sync', async (req, res) => {
    const { state } = req.body;
    const { error } = await supabase.from('db_state').update({
        users: state.users,
        content: state.content,
        lectii: state.lectii,
        docs: state.docs,
        resp: state.resp
    }).eq('id', 1);

    if (error) return res.status(500).json({ success: false });
    res.json({ success: true });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server activ pe portul ${PORT}`));