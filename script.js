const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
let currentTool="draw";
const brushSize = document.getElementById('brush-size');;
const colorPick = document.getElementById('color-pick');

const drawBtn = document.getElementById('draw-btn');

const cleanBtn = document.getElementById('clean-btn');

const eraseBtn = document.getElementById('erase-btn');

const undoBtn = document.getElementById('undo-btn');

const stampBtn = document.getElementById('stamp-btn');

const history = []; // масив для історії кнопки Undo 

function saveState(){ // функція для збереження стану canvas
    history.push(canvas.toDataURL()); // перетворюємо все що намальовано у картинку
}

function resizeCanvas(){ // функція ресайзингу вікна canvas
    const sidebar = document.querySelector('.sidebar');
    const toolbar = document.querySelector('.toolbar');

    canvas.width = window.innerWidth - sidebar.offsetWidth; // ширина вікна мінус sidebar
    canvas.height = window.innerHeight - toolbar.offsetHeight; 


    ctx.lineCap = 'round'; 
    ctx.lineWidth = brushSize.value;
    ctx.strokeStyle = colorPick.value;
    // після зміни розміру canvas скидає налаштування, тому повертаємо їх
}

resizeCanvas();
saveState();

drawBtn.classList.add('active'); // кнопка Draw активна з початку



const prevState = {
    x: undefined,
    y: undefined
}

function initStateMachine(onDraw, onIdle){
    const STATES = {
        DRAW: 'draw',
        IDLE: 'idle'
    }

    let currentState = STATES.IDLE

    return{
        next(action, x, y){
            switch(action){
                case 'move':
                    if(currentState === STATES.DRAW){
                        onDraw(x,y); // якщо стан draw - малюємо(кнопка миші натиснута)
                    }
                    else{
                        onIdle(x,y)
                    }

                    break;
                case 'up':
                    currentState = STATES.IDLE;
                    prevState.x = undefined;  // скидаємо попередню позицію коли миша відтиснута, 
                    // щоб лінія не стрибнула до нової точки
                    prevState.y = undefined;
                    break
                case 'down':
                    currentState = STATES.DRAW;
                    break
            }
        }
    }
}


function drawStamp(x, y){
    const size = ctx.lineWidth * 2; // розмір кола залежить від повзунка * 2
    ctx.fillStyle = ctx.strokeStyle; // колір штампу це поточний колір
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2); // малює коло(https://developer.mozilla.org/en-US/docs/Web/API/CanvasRenderingContext2D/arc)
    ctx.fill();
}

const machine = initStateMachine((x, y) => {
    if(prevState.x && prevState.y){
        ctx.beginPath();
        ctx.moveTo(prevState.x, prevState.y);
        ctx.lineTo(x, y);
        ctx.stroke(); // відображаємо лінію на canvas
        ctx.closePath();

    }

    prevState.x = x;
    prevState.y = y;
}, (x,y) =>{ // другий колбек onIdle

})


brushSize.addEventListener('input', (event)=>{
    ctx.lineWidth = event.target.value;
})

colorPick.addEventListener('input', (event)=>{
    ctx.strokeStyle = event.target.value;
})

drawBtn.addEventListener('click', ()=>{
    ctx.strokeStyle = document.getElementById('color-pick').value;
    drawBtn.classList.add('active');
    eraseBtn.classList.remove('active');
    stampBtn.classList.remove('active');
    currentTool = 'draw';
})

undoBtn.addEventListener('click', ()=>{
    if(history.length > 1){ // умова якщо є куди повертатись 
        history.pop(); // видаляємо останній знімок
        const img = new Image(); // image - контейнер для картинки
        img.src=history[history.length-1];
        img.onload = () =>{  // коли картинка завантажилась => очищуємо та малюємо знімок на canvas
            ctx.clearRect(0,0,canvas.width, canvas.height);
            ctx.drawImage(img, 0, 0);
        }
    }
})

stampBtn.addEventListener('click', ()=>{
    stampBtn.classList.add('active');
    drawBtn.classList.remove('active');
    eraseBtn.classList.remove('active');
    currentTool='stamp';
})

cleanBtn.addEventListener('click', ()=>{
    ctx.clearRect(0,0, canvas.width, canvas.height)
})

eraseBtn.addEventListener('click', ()=>{
    ctx.strokeStyle = '#ffffff';
    eraseBtn.classList.add('active');
    drawBtn.classList.remove('active');
    stampBtn.classList.remove('active');
    currentTool = 'erase'
    
})
canvas.addEventListener('mousemove', (event)=>{
    machine.next('move', event.offsetX,
        event.offsetY)
})

canvas.addEventListener('mousedown',(event)=>{
    if (currentTool === 'stamp'){
        drawStamp(event.offsetX, event.offsetY);
        saveState();
    }
    else{
        machine.next('down', event.offsetX, event.offsetY); // machine переключається в стан DRAW
        
    }
   
})

canvas.addEventListener('mouseup', (event)=>{
    machine.next('up', event.offsetX, event.offsetY);
    saveState();
})

window.addEventListener('resize', resizeCanvas); // викликаємо при зміні розміру вікна




