// ================================
// SALITARENA SCRIPT (FULL FIXED)
// ================================

// ===== ACCOUNT SYSTEM =====
function register(){

let user=document.getElementById("regUser").value.trim();
let pass=document.getElementById("regPass").value.trim();

db.collection("users").doc(user).set({
    username:user,
    password:pass
})
.then(()=>{
    alert("Account Created!");
    window.location.href="login.html";
})
.catch((error)=>{
    console.error("Error:",error);
});

}

function login(){

let user=document.getElementById("loginUser").value.trim();
let pass=document.getElementById("loginPass").value.trim();

db.collection("users").doc(user).get()
.then((doc)=>{

if(doc.exists){

let data = doc.data();

if(pass === data.password){

localStorage.setItem("loggedInUser", user);
window.location.href="index.html";

}else{
alert("Wrong password");
}

}else{
alert("User not found");
}

});

}

// ====== CHECKLOGIN ======

function checkLogin(){
    let user = localStorage.getItem("loggedInUser");
    if(!user){
        window.location.href = "login.html";
    }
}

// ====== CHECKLOGOUT======


function logout(){
  localStorage.removeItem("loggedIn");
  window.location.href="login.html";
}

// ===== GAME VARIABLES =====
let score=0;
let correct=0;
let wrong=0;
let combo=0;
let current=0;
let timer;
let timeLeft=20;
let hintsLeft=3;
let gamePaused=false;
let gameStarted=false;
let words=[];
let difficultyMultiplier=1;

// ===== SOUND EFFECTS =====
const soundCorrect = new Audio("sounds/correct.mp3");
const soundWrong = new Audio("sounds/wrong.mp3");
const soundCombo = new Audio("sounds/combo.mp3");

// ================================
// QUESTIONS
// ================================
let filEngWords=[
{question:"Bahay",answer:"House"},
{question:"Kaibigan",answer:"Friend"},
{question:"Guro",answer:"Teacher"},
{question:"Araw",answer:"Sun"},
{question:"Tubig",answer:"Water"},
{question:"Pusa",answer:"Cat"},
{question:"Aso",answer:"Dog"},
{question:"Kapatid",answer:"Sibling"},
{question:"Puno",answer:"Tree"},
{question:"Pagkain",answer:"Food"}
];

let engFilWords=[
{question:"School",answer:"Paaralan"},
{question:"Love",answer:"Pag-ibig"},
{question:"Child",answer:"Bata"},
{question:"River",answer:"Ilog"},
{question:"Dog",answer:"Aso"},
{question:"Cat",answer:"Pusa"},
{question:"Teacher",answer:"Guro"},
{question:"Water",answer:"Tubig"},
{question:"House",answer:"Bahay"},
{question:"Food",answer:"Pagkain"}
];

let meaningWords=[
{question:"Taong tumutulong sa kapwa.",choices:["Mabait","Tamad","Magulo","Makulit"],answer:"Mabait"},
{question:"Taong ayaw gumawa ng gawain.",choices:["Masipag","Tamad","Matalino","Maayos"],answer:"Tamad"},
{question:"Taong palaging nagsasabi ng totoo.",choices:["Tapat","Sinungaling","Makulit","Tahimik"],answer:"Tapat"}
];

// ================================
// RANDOMIZER
// ================================
function shuffleQuestions(array){
for(let i=array.length-1;i>0;i--){
let j=Math.floor(Math.random()*(i+1));
[array[i],array[j]]=[array[j],array[i]];
}
return array;
}

// ===== GAME SETTINGS =====
function setGameType(type){
localStorage.setItem("gameType",type);
}

function setDifficulty(level){
localStorage.setItem("difficulty",level);

if(level==="Easy") difficultyMultiplier=1.2;
else if(level==="Medium") difficultyMultiplier=1;
else difficultyMultiplier=0.8;
}

// ===== START GAME =====
function startGame(){

score=0;
correct=0;
wrong=0;
combo=0;
current=0;
hintsLeft=3;

let type=localStorage.getItem("gameType")||"filEng";

if(type==="filEng") words=shuffleQuestions([...filEngWords]);
else if(type==="engFil") words=shuffleQuestions([...engFilWords]);
else words=shuffleQuestions([...meaningWords]);

let game=document.getElementById("gameSection");
if(game) game.style.display="block";

let hint=document.getElementById("hintCount");
if(hint) hint.innerText=hintsLeft;

loadQuestion();
}

// ===== LOAD QUESTION =====
function loadQuestion(){

if(current>=words.length){
finishGame();
return;
}

timeLeft=Math.floor(20*difficultyMultiplier);

let q=words[current];

let qWord=document.getElementById("questionWord");
if(qWord) qWord.innerText=q.question;

generateChoices(q);
startTimer();
}

// ===== TIMER =====
function startTimer(){

clearInterval(timer);

timer=setInterval(()=>{

  if(timeLeft % 5 === 0){
hintsLeft++;
let hint=document.getElementById("hintCount");
if(hint) hint.innerText=hintsLeft;

bubbleHint();
}

if(gamePaused) return;

timeLeft--;

let timerEl=document.getElementById("timer");
if(timerEl){
timerEl.innerText=timeLeft;

if(timeLeft > 12){
timerEl.style.color="green";
}
else if(timeLeft > 6){
timerEl.style.color="orange";
}
else{
timerEl.style.color="red";
timerEl.style.fontWeight="bold";
}
}

if(timeLeft<=0){

clearInterval(timer);

wrong++;
combo=0;

let result=document.getElementById("result");
if(result) result.innerText="Time's up! Correct: "+words[current].answer;

current++;

setTimeout(loadQuestion,1000);

}

},1000);

}

// ===== GENERATE CHOICES =====
function generateChoices(q){

let choices=[];

if(q.choices){
choices=[...q.choices];
}else{

choices=[q.answer];

while(choices.length<4){

let random=words[Math.floor(Math.random()*words.length)].answer;

if(!choices.includes(random)){
choices.push(random);
}

}

}

choices.sort(()=>Math.random()-0.5);

let html="";

choices.forEach((choice,index)=>{

let letter=String.fromCharCode(65+index);

html+=`<button onclick="selectAnswer('${choice}')">${letter}. ${choice}</button>`;

});

let choiceBox=document.getElementById("choices");
if(choiceBox) choiceBox.innerHTML=html;

}

// ===== SELECT ANSWER =====
function selectAnswer(choice){

clearInterval(timer);

let correctAnswer=words[current].answer;

let result=document.getElementById("result");

if(choice===correctAnswer){

score+=10;
correct++;
combo++;

soundCorrect.play();

if(combo>=3){
soundCombo.play();
showComboAura();
}

if(combo>=5){
fireworks();
}

}else{


wrong++;
combo=0;

soundWrong.play();
screenShake();

if(result) result.innerText="Wrong! Correct: "+correctAnswer;

showEffect("wrong");

}

updateDisplays();

current++;

setTimeout(loadQuestion,1000);

}

// ===== UPDATE DISPLAY =====
function updateDisplays(){

let scoreEl=document.getElementById("score");
let comboEl=document.getElementById("comboDisplay");

if(scoreEl) scoreEl.innerText=score;
if(comboEl) comboEl.innerText=combo;

}

// ===== FINISH GAME =====
function finishGame() {
    clearInterval(timer);
    
    alert(`Game Over! Your score: ${score}`);

    let user = localStorage.getItem("loggedInUser");
    if(!user) return;

    // Save to localStorage
    let history = JSON.parse(localStorage.getItem("salitarenaHistory")) || [];
    history.push({
        username: user,
        score,
        correct,
        wrong,
        level: localStorage.getItem("difficulty") || "Unknown",
        date: new Date()
    });
    localStorage.setItem("salitarenaHistory", JSON.stringify(history));

    // Save to Firestore
    db.collection("history").add({
        username: user,
        score: score,
        correct: correct,
        wrong: wrong,
        level: localStorage.getItem("difficulty") || "Unknown",
        date: new Date()
    })
    .then(() => {
        console.log("History saved!");
        window.location.href = "history.html";
    })
    .catch((error) => {
        console.error("Firestore error:", error);
        // Still redirect even if Firestore fails
        window.location.href = "history.html";
    });
}

// ===== HINT =====
function useHint(){

if(hintsLeft <= 0){
alert("No hints left!");
return;
}

hintsLeft--;

let hintCount = document.getElementById("hintCount");
if(hintCount) hintCount.innerText = hintsLeft;

let answer = words[current].answer;

// show first letter as hint
let hintText = "Hint: The answer starts with '" + answer.charAt(0) + "'";

let result = document.getElementById("result");
if(result) result.innerText = hintText;

}

// ===== CLEAR HISTORY =====
function clearHistory(){
localStorage.removeItem("salitarenaHistory");
location.reload();
}

// ===== LOAD HISTORY =====
function loadHistory() {
    let user = localStorage.getItem("loggedInUser");

    // 1️⃣ Load from localStorage
    let history = JSON.parse(localStorage.getItem("salitarenaHistory")) || [];
    let table = document.getElementById("historyTable");

    history.filter(h => h.username === user)
        .sort((a,b)=> new Date(b.date)-new Date(a.date))
        .forEach(game => {
            let row = table.insertRow(-1);
            let date = new Date(game.date);
            row.insertCell(0).innerText = date.toLocaleDateString();
            row.insertCell(1).innerText = date.toLocaleTimeString();
            row.insertCell(2).innerText = game.level;
            row.insertCell(3).innerText = game.score;
            row.insertCell(4).innerText = game.correct;
            row.insertCell(5).innerText = game.wrong;
        });

    // 2️⃣ Optional: sync Firestore later
    db.collection("history")
      .where("username", "==", user)
      .orderBy("date", "desc")
      .get()
      .then(querySnapshot => {
          querySnapshot.forEach(doc => {
              let game = doc.data();
              // Optional: check if it exists in localStorage to avoid duplicates
          });
      });
}

// ===== SAVE HISTORY =====

function saveHistoryLocal() {
    let history = JSON.parse(localStorage.getItem("salitarenaHistory")) || [];
    history.push({
        username: localStorage.getItem("loggedInUser"),
        score,
        correct,
        wrong,
        level: localStorage.getItem("difficulty"),
        date: new Date()
    });
    localStorage.setItem("salitarenaHistory", JSON.stringify(history));
}

// ===== VISUAL EFFECTS =====

function showEffect(type){

let effect=document.getElementById("effect");
if(!effect) return;

if(type==="correct"){
effect.innerHTML="👍 😄 <br> Very Good!";
speak("Very good");
}

if(type==="wrong"){
effect.innerHTML="👎 😢";
}

if(type==="combo"){
effect.innerHTML="🔥 COMBO x"+combo+" 🔥";
}

setTimeout(()=>{
effect.innerHTML="";
},1500);

}

// ===== VOICE =====
function speak(text){

let msg=new SpeechSynthesisUtterance(text);
msg.rate=1;
msg.pitch=1.2;
speechSynthesis.speak(msg);

}


function bubbleHint(){

let effect=document.getElementById("effect");
if(!effect) return;

let bubble=document.createElement("div");
bubble.innerHTML="🫧 +1 Hint!";
bubble.style.fontSize="20px";
bubble.style.animation="floatUp 2s ease";

effect.appendChild(bubble);

setTimeout(()=>{
bubble.remove();
},2000);

}


function fireworks(){

let container=document.getElementById("fireworks");

for(let i=0;i<25;i++){

let particle=document.createElement("div");

particle.className="firework";

let x=(Math.random()*400)-200+"px";
let y=(Math.random()*400)-200+"px";

particle.style.setProperty("--x",x);
particle.style.setProperty("--y",y);

particle.style.left="50%";
particle.style.top="40%";

particle.style.backgroundColor=`hsl(${Math.random()*360},100%,50%)`;

container.appendChild(particle);

setTimeout(()=>{
particle.remove();
},1000);

}

}


function showComboAura(){

let aura=document.getElementById("comboAura");

aura.innerHTML="🔥🔥🔥";

aura.classList.add("fireAura");

setTimeout(()=>{
aura.classList.remove("fireAura");
aura.innerHTML="";
},2000);

}

function screenShake(){

document.body.classList.add("shake");

setTimeout(()=>{
document.body.classList.remove("shake");
},400);

}


const firebaseConfig = {
  apiKey: "AIzaSyDe9HrRx7vUjh-RhTfyDvX5XumN0Xw5n6U",
  authDomain: "salit-c88fc.firebaseapp.com",
  projectId: "salit-c88fc",
  storageBucket: "salit-c88fc.firebasestorage.app",
  messagingSenderId: "584512584768",
  appId: "1:584512584768:web:34ffa9eff95db3fe6573a5"
};

firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();