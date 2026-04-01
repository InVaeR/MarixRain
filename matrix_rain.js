const canvas = document.getElementById("matrixCanvas");
const ctx = canvas.getContext("2d");

// Настройки
const config = {
  textSize: 28,
  columnWidth: 25,
  frameRate: 60,
};

let rainDrops = [];
let lastTime = 0;
let frameInterval = 1000 / config.frameRate;
let frameCounter = 0;

// Инициализация Canvas
function setup() {
  resizeCanvas();
  initializeRainDrops();
  
  // Запуск анимации
  requestAnimationFrame(animate);
}

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function initializeRainDrops() {
  rainDrops = [];
  const columns = Math.ceil(canvas.width / config.columnWidth);
  for (let i = 0; i < columns; i++) {
    rainDrops.push(new RainDrop(i * config.columnWidth));
  }
}

function animate(timestamp) {
  requestAnimationFrame(animate);

  if (!lastTime) lastTime = timestamp;
  const deltaTime = timestamp - lastTime;

  if (deltaTime > frameInterval) {
    ctx.fillStyle = "#01140a60";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    checkAndCreateNewRainDrops();

    // Обновление и отрисовка капель
    for (let rainDrop of rainDrops) {
      rainDrop.update();
      rainDrop.show();
    }

    removeFinishedRainDrops();

    lastTime = timestamp - (deltaTime % frameInterval);
    frameCounter++;
  }
}

function checkAndCreateNewRainDrops() {
  for (let i = 0; i < rainDrops.length; i++) {
    const drop = rainDrops[i];
    if (drop.isReady() && !drop.hasReplacement) {
      rainDrops.push(new RainDrop(drop.x));
      drop.hasReplacement = true;
    }
  }
}

function removeFinishedRainDrops() {
  for (let i = rainDrops.length - 1; i >= 0; i--) {
    if (rainDrops[i].isFinished()) {
      rainDrops.splice(i, 1);
    }
  }
}

class Character {
  constructor(x, y, speed, changeProbability, brightness, isLeading) {
    this.x = x;
    this.y = y;
    this.speed = speed;
    this.changeProbability = changeProbability;
    this.char = this.getRandomMatrixChar();
    this.brightness = brightness;
    this.isLeading = isLeading;
  }

  getRandomMatrixChar() {
    const matrixChars = "0123456789abcdefghijklmnopqrstuvwxyz |:+*_=<>";
    return matrixChars.charAt(Math.floor(Math.random() * matrixChars.length));
  }

  update() {
    this.y += this.speed;

    if (Math.random() < this.changeProbability) {
      this.char = this.getRandomMatrixChar();
    }
  }

  show() {
    const realY = Math.floor(this.y / config.textSize) * config.textSize;
    // const realY = this.y;
    ctx.font = `${config.textSize}px 'Matrix Code NFI'`;
    ctx.textAlign = "center";

    if (this.isLeading) {
      // Ведущий символ
      ctx.fillStyle = "rgb(180, 255, 200)";

      // Эффект свечения для ведущего символа
      // ctx.shadowColor = "rgba(124, 248, 163, 0.6)";
      ctx.shadowColor = "rgba(180, 255, 255, 0.9)";
      ctx.shadowBlur = 10;
    } else {
      // Обычные символы
      ctx.fillStyle = `rgba(0, 255, 70, ${this.brightness / 255})`;
      ctx.shadowBlur = 0;
    }

    ctx.fillText(this.char, this.x, realY);

    // Сброс тени после отрисовки
    ctx.shadowBlur = 0;
  }
}

class RainDrop {
  constructor(x) {
    this.characters = [];
    this.length = Math.random() * 20 + 10;
    this.speed = Math.random() * 5 + 3;
    this.changeProbability = Math.random() * 0.02 + 0.01;
    this.x = x;
    this.hasReplacement = false;

    const initialOffset = Math.random() * 50 - 100;

    for (let i = 0; i < this.length; i++) {
      if (i === 0) {
        this.characters.push(
          new Character(
            this.x,
            initialOffset - i * config.textSize,
            this.speed,
            this.changeProbability,
            255,
            true
          )
        );
      } else {
        const brightness = this.map(i, this.length - 1, 0, 50, 220);
        this.characters.push(
          new Character(
            this.x,
            initialOffset - i * config.textSize,
            this.speed,
            this.changeProbability,
            brightness,
            false
          )
        );
      }
    }
  }

  map(value, start1, stop1, start2, stop2) {
    return start2 + (stop2 - start2) * ((value - start1) / (stop1 - start1));
  }

  update() {
    for (let character of this.characters) {
      character.update();
    }
  }

  show() {
    for (let character of this.characters) {
      character.show();
    }
  }

  isFinished() {
    return (
      this.characters[this.characters.length - 1].y >
      canvas.height + config.textSize
    );
  }

  isReady() {
    return this.characters[0].y > canvas.height;
  }
}

// Обработчик изменения размера окна
window.addEventListener("resize", () => {
  resizeCanvas();
  initializeRainDrops();
});

// Запуск приложения
window.addEventListener("load", setup);
