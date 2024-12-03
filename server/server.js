const express = require('express');
const axios = require('axios');
const cors = require('cors');

const app = express();
app.use(express.json());
app.use(
    cors({
        origin:"http://localhost:3000"
    })
);

app.post('/synthesize', async (req, res) => {
    const text = req.body.text;
    const apiKey = 'AIzaSyBpReFDqd2IERMtpm5KPdRl0FHNLYqXsV8'
    const endpoint = `https://texttospeech.googleapis.com/v1beta1/text:synthesize?key=${apiKey}`;
    const payload = {
        "audioConfig": {
          "audioEncoding": "MP3",
          "effectsProfileId": [
            "small-bluetooth-speaker-class-device"
          ],
          "pitch": 0,
          "speakingRate": 0
        },
        "input": {
          "text": text
        },
        "voice": {
          "languageCode": "en-US",
          "name": "en-US-Journey-F"
        }
      };

      const response = await axios.post(endpoint, payload);
      res.json(response.data);
});

const port = 3001;
app.listen(port, () => {
    console.log(`Server is running on port ${port}`);
});