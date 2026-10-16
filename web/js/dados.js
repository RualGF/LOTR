/**
 * TIRADOR DE DADOS MERP (1d100 y 1d10)
 * Efectos visuales y generador de tiradas con reglas oficiales.
 */

const DadosMERP = {
  // Genera un número entero entre min y max (inclusive)
  tirar(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  },

  // Tirada 1d100 estándar (1 a 100)
  d100() {
    return this.tirar(1, 100);
  },

  // Tirada 1d10 (1 a 10)
  d10() {
    return this.tirar(1, 10);
  },

  // Genera 6 características según MERP (Sección 3.4):
  // Tiradas de 1d100 ignorando resultados menores de 20 (hasta tener 6 >= 20)
  tirar6CaracteristicasMERP() {
    const resultados = [];
    while (resultados.length < 6) {
      const roll = this.d100();
      if (roll >= 20) {
        resultados.push(roll);
      }
    }
    // Ordenar de mayor a menor para facilidad de asignación
    return resultados.sort((a, b) => b - a);
  },

  // Tiradas para Desarrollo Físico (Puntos de Vida)
  tirarPuntosVida(gradosDF) {
    const numGrados = Math.max(1, parseInt(gradosDF, 10) || 1);
    const tiradas = [];
    for (let i = 0; i < numGrados; i++) {
      tiradas.push(this.d10());
    }
    return tiradas;
  },

  // Efecto de sonido sintético de dados usando Web Audio API (sin descargas)
  reproducirSonidoDado() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;
      const ctx = new AudioContext();
      
      const ahora = ctx.currentTime;
      // Secuencia de pequeños "clacs" simula dados rodando sobre madera
      for (let i = 0; i < 5; i++) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(140 + Math.random() * 80, ahora + i * 0.04);
        
        gain.gain.setValueAtTime(0.15, ahora + i * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.001, ahora + i * 0.04 + 0.035);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        
        osc.start(ahora + i * 0.04);
        osc.stop(ahora + i * 0.04 + 0.04);
      }
    } catch (e) {
      // Si el navegador bloquea el audio no interrumpe el flujo
    }
  }
};
