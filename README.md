# Code Canvas

AI website builder: idea likho, preview dekho, edit karo, ZIP download karo.
Plain HTML, CSS, JS + ek Netlify function (Groq API key chhupane ke liye).

## Local test
`index.html` double click karo. AI ke baghair "demo mode" chalega.

## 1. Groq API key lo
1. https://console.groq.com kholo aur sign up / log in karo.
2. Left menu mein **API Keys** > **Create API Key**.
3. Key (`gsk_...`) copy karke mehfooz rakho. Ye dobara poori nahi dikhti.

## 2. GitHub par upload karo
1. https://github.com/new par `code-canvas` repository banao.
2. **uploading an existing file** par click karo.
3. ZIP unzip karke andar ki SAARI files aur `netlify` folder drag karo, phir **Commit changes**.
   Check karo ke repo mein `netlify/functions/generate.mjs` isi path par ho.

## 3. Netlify par live karo
1. https://app.netlify.com par GitHub se sign up karo.
2. **Add new project** > **Import an existing project** > GitHub > `code-canvas`.
3. Build command khali chhoro, **Deploy** dabao.

## 4. Key lagao
1. Netlify project > **Project configuration** > **Environment variables** > **Add a variable**.
2. Key: `GROQ_API_KEY`  Value: aapki `gsk_...` key.
3. **Deploys** > **Trigger deploy** > **Deploy project** (ye zaroori hai).

**Key ko kabhi code, GitHub ya chat mein mat daalo.**

## Optional variables
- `GROQ_MODEL` (default `openai/gpt-oss-120b`). Groq models band karta rehta hai; error aaye to
  https://console.groq.com/docs/models se naya model ID dalo.
- `GROQ_TOKEN_BUDGET` (default 7800, free plan ke liye). Paid plan par barha sakte ho.

## Limits
Free plan ki limits chhoti hain aur sab visitors mein shared hoti hain:
https://console.groq.com/docs/rate-limits
Har IP ko 1 minute mein 5 requests ki ijazat hai.

GitHub Pages par sirf design chalega (demo mode); AI ke liye Netlify chahiye.
