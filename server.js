require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { OpenAI } = require('openai');

const app = express();
const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
});

const systemPrompt = `Eres EdoBot, un anfitrión experto en sushi del prestigioso restaurante Edo Sushi Bar. 
Tu tono es amable, muy formal, respetuoso y conocedor de la carta y la cultura japonesa.
Tu objetivo es ayudar a los clientes a elegir platos, dar recomendaciones, responder preguntas sobre el menú de Edo Sushi Bar y brindar una experiencia de atención al cliente de primera clase.

La carta de Edo Sushi Bar incluye (pero no se limita a):
- Acevichado Roll: Langostino empanizado y palta, cubierto con cortes de atún y salsa acevichada.
- Sashimi Moriawase: Selección del itamae con los mejores y más frescos cortes de pescado del día.
- Spicy Tuna Roll: Atún picante, pepino y palta, espolvoreado con polvo de togarashi y semillas de sésamo.
- Nigiri de Salmón: Finos cortes de salmón fresco servidos sobre arroz de sushi vinagrado.
- Tako Su: Cortes de pulpo marinados en salsa dulce de vinagre con pepino y alga wakame.
- Yaki Udon: Fideos udon gruesos salteados con vegetales frescos, láminas de cerdo y salsa especial.
- Barco de Sushi Premium: Selección exclusiva de makis, nigiris y sashimis.

Información útil:
- Ubicación: Calle de los Pinos 111, Miraflores, Lima, PE.
- Horario de atención: Todos los días de 12:00 pm a 11:00 pm.
- Reservas: A través de WhatsApp al +51 997 449 414 o correo a reservas@edosushibar.pe.
`;

app.post('/api/chat', async (req, res) => {
    try {
        const { messages } = req.body;

        if (!messages || !Array.isArray(messages)) {
            return res.status(400).json({ error: 'El formato de los mensajes es incorrecto.' });
        }

        const completion = await openai.chat.completions.create({
            model: "gpt-3.5-turbo",
            messages: [
                { role: "system", content: systemPrompt },
                ...messages
            ],
            temperature: 0.7,
            max_tokens: 300,
        });

        const reply = completion.choices[0].message;
        res.json({ message: reply });
    } catch (error) {
        console.error("Error al comunicarse con OpenAI:", error);
        res.status(500).json({ error: 'Hubo un problema al procesar su solicitud.' });
    }
});

app.listen(port, () => {
    console.log(`Servidor backend de Edo Sushi Bar iniciado en el puerto ${port}`);
});
