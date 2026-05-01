const texts = ["Hello world", "How are you?", "This is a test"];
const sourceLang = "en";
const targetLang = "es";

async function run() {
  const combined = texts.join(" \n|||\n ");
  const urlParams = new URLSearchParams();
  urlParams.append("client", "gtx");
  urlParams.append("sl", sourceLang);
  urlParams.append("tl", targetLang);
  urlParams.append("dt", "t");
  urlParams.append("q", combined);

  const url = `https://translate.googleapis.com/translate_a/single?${urlParams.toString()}`;
  const res = await fetch(url);
  const data = await res.json();
  
  let translatedText = "";
  if (data && data[0]) {
    for (const segment of data[0]) {
      if (segment[0]) translatedText += segment[0];
    }
  }
  
  const result = translatedText.split(/\s*\|\|\|\s*/).map(s => s.trim());
  console.log(result);
}

run();
