<template>
  <div class="chess-board">
    <div class="board-container">
      <div class="board">
        <div v-for="row in 8" :key="row" class="board-row">
          <div
            v-for="col in 8"
            :key="col"
            class="board-square"
            :class="getSquareClass(row, col)"
            @click="handleSquareClick({ row, col })"
          >
            <div class="square-coordinates" v-if="showCoordinates">
              {{ getSquareName(row, col) }}
            </div>

            <div
              v-if="isValidMove({ row, col })"
              class="valid-move-indicator"
              :class="{ 'capture-move': isValidCaptureMove({ row, col }) }"
            ></div>

            <Pawn
              v-if="getPieceAtPosition({ row, col })?.type === 'pawn'"
              :color="getPieceAtPosition({ row, col })?.color || 'white'"
              :class="{
                selected: isSelectedPiece({ row, col }),
                'capture-target': isValidCaptureMove({ row, col }),
                capturing: isCapturingPiece({ row, col }),
                dying: isDyingPiece({ row, col }),
                moving: isMovingPiece({ row, col }),
                promoting: isPromotingPawn({ row, col }),
              }"
            />
            <Rook
              v-if="getPieceAtPosition({ row, col })?.type === 'rook'"
              :color="getPieceAtPosition({ row, col })?.color || 'white'"
              :class="{
                selected: isSelectedPiece({ row, col }),
                'capture-target': isValidCaptureMove({ row, col }),
                capturing: isCapturingPiece({ row, col }),
                dying: isDyingPiece({ row, col }),
                moving: isMovingPiece({ row, col }),
              }"
            />
            <Knight
              v-if="getPieceAtPosition({ row, col })?.type === 'knight'"
              :color="getPieceAtPosition({ row, col })?.color || 'white'"
              :class="{
                selected: isSelectedPiece({ row, col }),
                'capture-target': isValidCaptureMove({ row, col }),
                capturing: isCapturingPiece({ row, col }),
                dying: isDyingPiece({ row, col }),
                moving: isMovingPiece({ row, col }),
              }"
            />
            <Bishop
              v-if="getPieceAtPosition({ row, col })?.type === 'bishop'"
              :color="getPieceAtPosition({ row, col })?.color || 'white'"
              :class="{
                selected: isSelectedPiece({ row, col }),
                'capture-target': isValidCaptureMove({ row, col }),
                capturing: isCapturingPiece({ row, col }),
                dying: isDyingPiece({ row, col }),
                moving: isMovingPiece({ row, col }),
              }"
            />
            <Queen
              v-if="getPieceAtPosition({ row, col })?.type === 'queen'"
              :color="getPieceAtPosition({ row, col })?.color || 'white'"
              :class="{
                selected: isSelectedPiece({ row, col }),
                'capture-target': isValidCaptureMove({ row, col }),
                capturing: isCapturingPiece({ row, col }),
                dying: isDyingPiece({ row, col }),
                moving: isMovingPiece({ row, col }),
                promoted: isPromotedQueen({ row, col }),
              }"
            />
            <King
              v-if="getPieceAtPosition({ row, col })?.type === 'king'"
              :color="getPieceAtPosition({ row, col })?.color || 'white'"
              :class="{
                selected: isSelectedPiece({ row, col }),
                'capture-target': isValidCaptureMove({ row, col }),
                capturing: isCapturingPiece({ row, col }),
                dying: isDyingPiece({ row, col }),
                moving: isMovingPiece({ row, col }),
              }"
            />

            <div v-if="isPromotingPawn({ row, col })" class="promotion-indicator">
              <div class="promotion-text">♕</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Game controls and info -->
    <div class="game-controls">
      <!-- Game timer and turn indicator -->
      <div class="game-header">
        <div class="game-timer">
          <div class="timer-label">Tempo de Jogo</div>
          <div class="timer-display">{{ formatGameTime() }}</div>
        </div>

        <div class="turn-indicator">
          <div class="turn-text">Turno: {{ currentTurn === 'white' ? 'Brancas' : 'Pretas' }}</div>
          <div
            v-if="isKingInCheck(currentTurn === 'white' ? 'black' : 'white')"
            class="check-alert"
          >
            ♔ XEQUE! {{ currentTurn === 'white' ? 'PRETAS' : 'BRANCAS' }}
          </div>
          <div class="promoted-queens-info">
            <div class="queen-count">
              <span class="queen-icon">♕</span>
              <span class="count-text">Brancas: {{ getPromotedQueensCount('white') }}</span>
            </div>
            <div class="queen-count">
              <span class="queen-icon">♛</span>
              <span class="count-text">Pretas: {{ getPromotedQueensCount('black') }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Controls -->
      <div class="controls">
        <button @click="toggleCoordinates" class="control-btn">
          {{ showCoordinates ? 'Ocultar' : 'Mostrar' }} Coordenadas
        </button>
        <button @click="clearNotifications" class="control-btn">Limpar Notificações</button>
      </div>

      <!-- Game info panels -->
      <div class="game-panels">
        <!-- Captured pieces -->
        <div class="captured-pieces-panel">
          <h3>Peças Capturadas</h3>
          <div class="captured-pieces">
            <div class="captured-section">
              <h4>Brancas</h4>
              <div class="captured-list">
                <span
                  v-for="piece in capturedPieces.filter((p) => p.color === 'white')"
                  :key="`${piece.type}-${piece.position.row}-${piece.position.col}`"
                  class="captured-piece white-piece"
                >
                  {{ getPieceIcon(piece.type) }}
                </span>
              </div>
            </div>
            <div class="captured-section">
              <h4>Pretas</h4>
              <div class="captured-list">
                <span
                  v-for="piece in capturedPieces.filter((p) => p.color === 'black')"
                  :key="`${piece.type}-${piece.position.row}-${piece.position.col}`"
                  class="captured-piece black-piece"
                >
                  {{ getPieceIcon(piece.type) }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Move notifications -->
        <div class="notifications-panel">
          <h3>Últimos Movimentos</h3>
          <div class="notifications-list">
            <div
              v-for="notification in moveNotifications.slice().reverse()"
              :key="notification.timestamp"
              class="notification-item"
              :class="{
                'capture-move': notification.isCapture,
                'promotion-move': notification.isPromotion,
                'check-move': notification.isCheck,
              }"
            >
              <div class="move-info">
                <span class="piece-icon">{{ getPieceIcon(notification.piece.type) }}</span>
                <span class="move-text">
                  {{ positionToNotation(notification.from) }} →
                  {{ positionToNotation(notification.to) }}
                </span>
                <span v-if="notification.isCapture" class="capture-indicator">×</span>
                <span v-if="notification.isPromotion" class="promotion-indicator">♕</span>
                <span v-if="notification.isCheck" class="check-indicator">♔</span>
              </div>
              <div class="move-time">{{ formatTime(notification.timestamp) }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- Victory Modal -->
    <div v-if="showVictoryModal" class="victory-modal-overlay">
      <div class="victory-modal">
        <div class="victory-header">
          <h2>🎉 VITÓRIA! 🎉</h2>
          <div class="winner-text">{{ winner === 'white' ? 'BRANCAS' : 'PRETAS' }} VENCERAM!</div>
        </div>

        <div class="game-statistics">
          <h3>📊 Estatísticas da Partida</h3>
          <div class="stats-grid">
            <div class="stat-item">
              <div class="stat-label">Tempo Total</div>
              <div class="stat-value">{{ formatGameTime() }}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">Total de Movimentos</div>
              <div class="stat-value">{{ gameStats.totalMoves }}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">Capturas</div>
              <div class="stat-value">{{ gameStats.captures }}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">Promoções</div>
              <div class="stat-value">{{ gameStats.promotions }}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">Xeques</div>
              <div class="stat-value">{{ gameStats.checks }}</div>
            </div>
            <div class="stat-item">
              <div class="stat-label">Peças Capturadas</div>
              <div class="stat-value">{{ capturedPieces.length }}</div>
            </div>
          </div>
        </div>

        <div class="victory-actions">
          <button @click="resetGame" class="victory-btn primary">🎮 Nova Partida</button>
          <button @click="closeVictoryModal" class="victory-btn secondary">❌ Fechar</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, onUnmounted, computed, ref, watch } from 'vue';
import { useChessStore } from 'src/stores/chess-store';
import Pawn from './pieces/PawnPiece.vue';
import Rook from './pieces/RookPiece.vue';
import Knight from './pieces/KnightPiece.vue';
import Bishop from './pieces/BishopPiece.vue';
import Queen from './pieces/QueenPiece.vue';
import King from './pieces/KingPiece.vue';

const chessStore = useChessStore();

// Initialize the board when component mounts
onMounted(() => {
  chessStore.initializeBoard();
});

const getSquareClass = (row: number, col: number): string => {
  const isEvenRow = row % 2 === 0;
  const isEvenCol = col % 2 === 0;

  const isLightSquare = (isEvenRow && isEvenCol) || (!isEvenRow && !isEvenCol);

  return isLightSquare ? 'light-square' : 'dark-square';
};

const getSquareName = (row: number, col: number): string => {
  const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];

  return `${files[col - 1]}${ranks[row - 1]}`;
};

const getPieceAtPosition = (position: { row: number; col: number }) => {
  return chessStore.getPieceAt(position);
};

const handleSquareClick = (position: { row: number; col: number }) => {
  const piece = chessStore.getPieceAt(position);

  if (piece && piece.color === chessStore.currentTurn) {
    // Select piece
    chessStore.selectPiece(position);
  } else if (chessStore.isValidMove(position)) {
    // Move piece
    chessStore.movePiece(position);
  } else {
    // Clear selection
    chessStore.clearSelection();
  }
};

const isValidMove = (position: { row: number; col: number }): boolean => {
  return chessStore.isValidMove(position);
};

const isValidCaptureMove = (position: { row: number; col: number }): boolean => {
  return chessStore.isValidCaptureMove(position);
};

const isSelectedPiece = (position: { row: number; col: number }): boolean => {
  return chessStore.isSelectedPiece(position);
};

const isCapturingPiece = (position: { row: number; col: number }): boolean => {
  return chessStore.isCapturingPiece(position);
};

const isDyingPiece = (position: { row: number; col: number }): boolean => {
  return chessStore.isDyingPiece(position);
};

const isMovingPiece = (position: { row: number; col: number }): boolean => {
  return chessStore.isMovingPiece(position);
};

const isPromotingPawn = (position: { row: number; col: number }): boolean => {
  return chessStore.isPromotingPawn(position);
};

const isPromotedQueen = (position: { row: number; col: number }): boolean => {
  return chessStore.isPromotedQueen(position);
};

const currentTurn = computed(() => chessStore.currentTurn);

const getPromotedQueensCount = (color: 'white' | 'black') => {
  return chessStore.getPromotedQueensCount(color);
};

const showCoordinates = computed(() => chessStore.showCoordinates);

const moveNotifications = computed(() => chessStore.moveNotifications);

const positionToNotation = (position: { row: number; col: number }) => {
  return chessStore.positionToNotation(position);
};

const toggleCoordinates = () => {
  chessStore.toggleCoordinates();
};

const clearNotifications = () => {
  chessStore.clearNotifications();
};

const getPieceIcon = (type: string): string => {
  const icons = {
    pawn: '♟',
    rook: '♜',
    knight: '♞',
    bishop: '♝',
    queen: '♕',
    king: '♔',
  };
  return icons[type as keyof typeof icons] || '?';
};

const formatTime = (timestamp: number): string => {
  const now = Date.now();
  const diff = now - timestamp;
  const seconds = Math.floor(diff / 1000);
  return `${seconds}s atrás`;
};

const formatGameTime = () => {
  const elapsed = gameOver.value ? chessStore.getGameTime() : gameTime.value;
  const minutes = Math.floor(elapsed / 60000);
  const seconds = Math.floor((elapsed % 60000) / 1000);
  return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
};

const isKingInCheck = (color: 'white' | 'black') => {
  return chessStore.isKingInCheck(color);
};

const capturedPieces = computed(() => chessStore.capturedPieces);
const gameStats = computed(() => chessStore.getGameStats());
const showVictoryModal = computed(() => chessStore.showVictoryModal);
const winner = computed(() => chessStore.winner);

const closeVictoryModal = () => {
  chessStore.closeVictoryModal();
};

const resetGame = () => {
  chessStore.resetGame();
};

// Real-time timer update
const gameTime = ref(0);
const gameOver = computed(() => chessStore.gameOver);
let timerInterval: ReturnType<typeof setInterval> | null = null;

onMounted(() => {
  // Start timer interval
  timerInterval = setInterval(() => {
    if (!gameOver.value) {
      gameTime.value = chessStore.getGameTime();
    }
  }, 1000);
});

onUnmounted(() => {
  // Clean up timer interval
  if (timerInterval) {
    clearInterval(timerInterval);
  }
});

// Watch for game over to stop timer
watch(gameOver, (isOver: boolean) => {
  if (isOver) {
    gameTime.value = chessStore.getGameTime();
  }
});
</script>

<style lang="scss" scoped>
.chess-board {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  min-height: 100vh;
  padding: 20px;
  background: linear-gradient(135deg, #2c3e50, #34495e);
}

.board-container {
  display: flex;
  justify-content: center;
  align-items: center;
}

.board {
  display: flex;
  flex-direction: column;
  border: 3px solid #8b4513;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.3);
  border-radius: 8px;
  overflow: hidden;
}

.board-row {
  display: flex;
  height: 60px;
}

.board-square {
  width: 60px;
  height: 60px;
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  transition: all 0.2s ease;
  cursor: pointer;

  &:hover {
    transform: scale(1.05);
    z-index: 10;
  }
}

.light-square {
  background-color: #f0d9b5;

  &:hover {
    background-color: #e6cfa0;
  }
}

.dark-square {
  background-color: #b58863;

  &:hover {
    background-color: #a67c52;
  }
}

.square-coordinates {
  position: absolute;
  top: 2px;
  left: 2px;
  font-size: 8px;
  color: rgba(0, 0, 0, 0.5);
  font-weight: bold;
}

.valid-move-indicator {
  position: absolute;
  width: 20px;
  height: 20px;
  border-radius: 50%;
  background-color: rgba(76, 175, 80, 0.6);
  border: 2px solid rgba(76, 175, 80, 0.8);
  z-index: 5;
  animation: pulse 2s infinite;

  &.capture-move {
    background-color: rgba(244, 67, 54, 0.7);
    border-color: rgba(244, 67, 54, 0.9);
    animation: capture-pulse 1.5s infinite;
  }
}

.game-controls {
  margin-top: 20px;
  display: flex;
  flex-direction: column;
  gap: 20px;
  max-width: 800px;
  width: 100%;
}

.game-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
}

.game-timer {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 15px;
  backdrop-filter: blur(10px);
  text-align: center;
  min-width: 150px;
}

.timer-label {
  color: rgba(255, 255, 255, 0.8);
  font-size: 12px;
  margin-bottom: 5px;
}

.timer-display {
  color: white;
  font-size: 24px;
  font-weight: bold;
  font-family: 'Courier New', monospace;
}

.check-alert {
  color: #f44336;
  font-weight: bold;
  font-size: 18px;
  animation: pulse 1s infinite;
  margin-top: 8px;
  text-shadow: 0 2px 4px rgba(244, 67, 54, 0.5);
  background: rgba(244, 67, 54, 0.1);
  padding: 8px 12px;
  border-radius: 6px;
  border: 2px solid rgba(244, 67, 54, 0.3);
}

.turn-indicator {
  padding: 10px 20px;
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  backdrop-filter: blur(10px);
  display: flex;
  flex-direction: column;
  align-items: center;
}

.turn-text {
  color: white;
  font-size: 18px;
  font-weight: bold;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.promoted-queens-info {
  margin-top: 10px;
  display: flex;
  gap: 20px;
}

.queen-count {
  display: flex;
  align-items: center;
  gap: 5px;
}

.queen-icon {
  font-size: 20px;
  color: #333;
}

.count-text {
  font-size: 16px;
  color: white;
  font-weight: bold;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

.controls {
  display: flex;
  gap: 10px;
  justify-content: center;
}

.control-btn {
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  border-radius: 4px;
  color: white;
  cursor: pointer;
  transition: all 0.2s ease;

  &:hover {
    background: rgba(255, 255, 255, 0.3);
    transform: scale(1.05);
  }
}

.notifications-panel {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 15px;
  backdrop-filter: blur(10px);
  max-height: 250px;
  overflow-y: auto;

  &::-webkit-scrollbar {
    width: 6px;
  }

  &::-webkit-scrollbar-track {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 3px;
  }

  &::-webkit-scrollbar-thumb {
    background: rgba(255, 255, 255, 0.3);
    border-radius: 3px;

    &:hover {
      background: rgba(255, 255, 255, 0.5);
    }
  }
}

.notifications-panel h3 {
  color: white;
  margin: 0 0 10px 0;
  font-size: 16px;
  text-align: center;
}

.notifications-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  max-height: 200px;
  overflow-y: auto;
}

.notification-item {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 4px;
  padding: 8px;
  transition: all 0.2s ease;
  border-left: 3px solid transparent;

  &.capture-move {
    border-left-color: #f44336;
  }

  &.promotion-move {
    border-left-color: #ffd700;
  }

  &.check-move {
    border-left-color: #f44336;
  }

  &:hover {
    background: rgba(255, 255, 255, 0.15);
    transform: translateX(2px);
  }
}

.move-info {
  display: flex;
  align-items: center;
  gap: 8px;
  color: white;
  font-size: 14px;
}

.piece-icon {
  font-size: 16px;
}

.move-text {
  font-weight: bold;
}

.capture-indicator {
  color: #f44336;
  font-weight: bold;
  font-size: 16px;
}

.promotion-indicator {
  color: #ffd700;
  font-size: 16px;
}

.check-indicator {
  color: #f44336;
  font-size: 16px;
  font-weight: bold;
}

.move-time {
  color: rgba(255, 255, 255, 0.7);
  font-size: 12px;
  margin-top: 4px;
}

.promotion-indicator {
  position: absolute;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background-color: rgba(255, 215, 0, 0.9);
  border: 3px solid rgba(255, 215, 0, 1);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 10;
  animation: promotion-glow 1.5s infinite alternate;
}

.promotion-text {
  font-size: 24px;
  color: #333;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.3);
}

// Selected piece styling
:deep(.selected) {
  transform: scale(1.1);
  z-index: 20;
  filter: drop-shadow(0 0 10px rgba(255, 215, 0, 0.8));
  animation: selected-glow 1s ease-in-out infinite alternate;
}

// Capture target styling
:deep(.capture-target) {
  animation: capture-shake 0.5s ease-in-out infinite alternate;
  filter: drop-shadow(0 0 12px rgba(244, 67, 54, 0.8));
  border: 3px solid rgba(244, 67, 54, 0.8);
  border-radius: 8px;
  background: rgba(244, 67, 54, 0.1);
}

// Capturing piece styling
:deep(.capturing) {
  animation: capture-fade 0.3s ease-in-out forwards;
  filter: drop-shadow(0 0 12px rgba(244, 67, 54, 0.8));
}

// Dying piece styling
:deep(.dying) {
  animation: death-animation 0.8s ease-in-out forwards;
  z-index: 20;
}

// Moving piece styling
:deep(.moving) {
  animation: walking-animation 0.6s ease-in-out;
  z-index: 15;
}

// Promoting piece styling
:deep(.promoting) {
  animation: promote-pulse 1s infinite alternate;
  filter: drop-shadow(0 0 15px rgba(255, 215, 0, 1));
}

// Promoted piece styling
:deep(.promoted) {
  animation: promote-fade 0.5s ease-in-out forwards;
  filter: drop-shadow(0 0 15px rgba(255, 215, 0, 1));
}

// Animations
@keyframes pulse {
  0%,
  100% {
    transform: scale(1);
    opacity: 0.8;
  }
  50% {
    transform: scale(1.1);
    opacity: 1;
  }
}

@keyframes capture-pulse {
  0%,
  100% {
    transform: scale(1);
    opacity: 0.7;
  }
  50% {
    transform: scale(1.2);
    opacity: 1;
  }
}

@keyframes selected-glow {
  0% {
    filter: drop-shadow(0 0 10px rgba(255, 215, 0, 0.8));
  }
  100% {
    filter: drop-shadow(0 0 15px rgba(255, 215, 0, 1));
  }
}

@keyframes capture-shake {
  0% {
    transform: translateX(0);
  }
  25% {
    transform: translateX(-1px);
  }
  75% {
    transform: translateX(1px);
  }
  100% {
    transform: translateX(0);
  }
}

@keyframes capture-fade {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.2);
    opacity: 0.8;
  }
  100% {
    transform: scale(0);
    opacity: 0;
  }
}

@keyframes promote-pulse {
  0%,
  100% {
    transform: scale(1);
    opacity: 0.8;
  }
  50% {
    transform: scale(1.1);
    opacity: 1;
  }
}

@keyframes promote-fade {
  0% {
    transform: scale(1);
    opacity: 1;
  }
  50% {
    transform: scale(1.2);
    opacity: 0.8;
  }
  100% {
    transform: scale(0);
    opacity: 0;
  }
}

@keyframes promotion-glow {
  0% {
    transform: scale(1);
    box-shadow: 0 0 10px rgba(255, 215, 0, 0.8);
  }
  100% {
    transform: scale(1.1);
    box-shadow: 0 0 20px rgba(255, 215, 0, 1);
  }
}

@keyframes death-animation {
  0% {
    transform: scale(1) rotate(0deg);
    opacity: 1;
    filter: drop-shadow(0 0 10px rgba(244, 67, 54, 0.8));
  }
  25% {
    transform: scale(1.2) rotate(5deg);
    opacity: 0.8;
    filter: drop-shadow(0 0 15px rgba(244, 67, 54, 1));
  }
  50% {
    transform: scale(0.8) rotate(-5deg);
    opacity: 0.6;
    filter: drop-shadow(0 0 20px rgba(244, 67, 54, 0.6));
  }
  75% {
    transform: scale(0.4) rotate(10deg);
    opacity: 0.3;
    filter: drop-shadow(0 0 25px rgba(244, 67, 54, 0.4));
  }
  100% {
    transform: scale(0) rotate(15deg);
    opacity: 0;
    filter: drop-shadow(0 0 30px rgba(244, 67, 54, 0));
  }
}

@keyframes walking-animation {
  0% {
    transform: scale(1) translateY(0);
    filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
  }
  25% {
    transform: scale(1.1) translateY(-3px);
    filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.4));
  }
  50% {
    transform: scale(1.05) translateY(-1px);
    filter: drop-shadow(0 3px 6px rgba(0, 0, 0, 0.35));
  }
  75% {
    transform: scale(1.08) translateY(-2px);
    filter: drop-shadow(0 4px 8px rgba(0, 0, 0, 0.4));
  }
  100% {
    transform: scale(1) translateY(0);
    filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.3));
  }
}

.game-panels {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
}

.captured-pieces-panel {
  background: rgba(255, 255, 255, 0.1);
  border-radius: 8px;
  padding: 15px;
  backdrop-filter: blur(10px);
  flex: 1;
  min-width: 250px;
}

.captured-pieces-panel h3 {
  color: white;
  margin: 0 0 15px 0;
  font-size: 16px;
  text-align: center;
}

.captured-pieces {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.captured-section h4 {
  color: rgba(255, 255, 255, 0.8);
  margin: 0 0 8px 0;
  font-size: 14px;
  text-align: center;
}

.captured-list {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  justify-content: center;
  min-height: 30px;
  padding: 8px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 4px;
}

.captured-piece {
  font-size: 20px;
  padding: 2px;
  border-radius: 3px;
  transition: all 0.2s ease;

  &.white-piece {
    color: #f0d9b5;
    text-shadow: 1px 1px 2px rgba(0, 0, 0, 0.5);
  }

  &.black-piece {
    color: #b58863;
    text-shadow: 1px 1px 2px rgba(255, 255, 255, 0.3);
  }

  &:hover {
    transform: scale(1.2);
  }
}

// Victory Modal Styles
.victory-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 1000;
  backdrop-filter: blur(10px);
}

.victory-modal {
  background: linear-gradient(135deg, #2c3e50, #34495e);
  border-radius: 20px;
  padding: 30px;
  max-width: 500px;
  width: 90%;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
  border: 3px solid rgba(255, 215, 0, 0.5);
  animation: modal-appear 0.5s ease-out;
}

.victory-header {
  text-align: center;
  margin-bottom: 25px;

  h2 {
    color: #ffd700;
    font-size: 28px;
    margin: 0 0 10px 0;
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
  }

  .winner-text {
    color: white;
    font-size: 20px;
    font-weight: bold;
    text-shadow: 0 2px 4px rgba(0, 0, 0, 0.5);
  }
}

.game-statistics {
  margin-bottom: 25px;

  h3 {
    color: white;
    font-size: 18px;
    margin: 0 0 15px 0;
    text-align: center;
  }

  .stats-grid {
    display: grid;
    grid-template-columns: repeat(2, 1fr);
    gap: 15px;
  }

  .stat-item {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 8px;
    padding: 12px;
    text-align: center;
    border: 1px solid rgba(255, 255, 255, 0.2);

    .stat-label {
      color: rgba(255, 255, 255, 0.8);
      font-size: 12px;
      margin-bottom: 5px;
    }

    .stat-value {
      color: white;
      font-size: 18px;
      font-weight: bold;
    }
  }
}

.victory-actions {
  display: flex;
  gap: 15px;
  justify-content: center;

  .victory-btn {
    padding: 12px 24px;
    border-radius: 8px;
    border: none;
    font-size: 16px;
    font-weight: bold;
    cursor: pointer;
    transition: all 0.2s ease;

    &.primary {
      background: linear-gradient(135deg, #27ae60, #2ecc71);
      color: white;

      &:hover {
        transform: scale(1.05);
        box-shadow: 0 4px 12px rgba(39, 174, 96, 0.4);
      }
    }

    &.secondary {
      background: linear-gradient(135deg, #e74c3c, #c0392b);
      color: white;

      &:hover {
        transform: scale(1.05);
        box-shadow: 0 4px 12px rgba(231, 76, 60, 0.4);
      }
    }
  }
}

@keyframes modal-appear {
  0% {
    opacity: 0;
    transform: scale(0.8) translateY(-20px);
  }
  100% {
    opacity: 1;
    transform: scale(1) translateY(0);
  }
}

// Responsive design
@media (max-width: 768px) {
  .board-row {
    height: 45px;
  }

  .board-square {
    width: 45px;
    height: 45px;
  }

  .valid-move-indicator {
    width: 15px;
    height: 15px;
  }

  .promotion-indicator {
    width: 30px;
    height: 30px;
  }

  .promotion-text {
    font-size: 20px;
  }

  .game-controls {
    gap: 15px;
  }

  .controls {
    flex-direction: column;
  }
}

@media (max-width: 480px) {
  .board-row {
    height: 35px;
  }

  .board-square {
    width: 35px;
    height: 35px;
  }

  .square-coordinates {
    font-size: 6px;
  }

  .valid-move-indicator {
    width: 12px;
    height: 12px;
  }

  .turn-text {
    font-size: 14px;
  }

  .promotion-indicator {
    width: 25px;
    height: 25px;
  }

  .promotion-text {
    font-size: 18px;
  }

  .notifications-panel {
    max-height: 200px;
  }

  .move-info {
    font-size: 12px;
  }
}
</style>
