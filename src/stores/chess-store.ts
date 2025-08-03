import { defineStore } from 'pinia';
import { ref } from 'vue';

export type PieceType = 'pawn' | 'rook' | 'knight' | 'bishop' | 'queen' | 'king';
export type PieceColor = 'white' | 'black';
export type Position = { row: number; col: number };

export interface ChessPiece {
  type: PieceType;
  color: PieceColor;
  position: Position;
  hasMoved: boolean;
  isPromoted?: boolean;
}

export interface GameState {
  pieces: ChessPiece[];
  selectedPiece: ChessPiece | null;
  validMoves: Position[];
  currentTurn: PieceColor;
  gameOver: boolean;
}

export interface MoveNotification {
  piece: ChessPiece;
  from: Position;
  to: Position;
  isCapture: boolean;
  capturedPiece?: ChessPiece | null;
  isPromotion: boolean;
  isCheck: boolean;
  timestamp: number;
}

export const useChessStore = defineStore('chess', () => {
  const pieces = ref<ChessPiece[]>([]);
  const selectedPiece = ref<ChessPiece | null>(null);
  const validMoves = ref<Position[]>([]);
  const currentTurn = ref<PieceColor>('white');
  const gameOver = ref(false);
  const capturedPiece = ref<ChessPiece | null>(null);
  const isCapturing = ref(false);
  const promotionPawn = ref<ChessPiece | null>(null);
  const moveNotifications = ref<MoveNotification[]>([]);
  const showCoordinates = ref(true);
  const capturedPieces = ref<ChessPiece[]>([]);
  const dyingPieces = ref<ChessPiece[]>([]);
  const movingPieces = ref<ChessPiece[]>([]);
  const gameStats = ref({
    totalMoves: 0,
    captures: 0,
    promotions: 0,
    checks: 0,
    gameStartTime: Date.now(),
    gameEndTime: null as number | null,
  });
  const showVictoryModal = ref(false);
  const winner = ref<PieceColor | null>(null);

  const initializeBoard = () => {
    const initialPieces: ChessPiece[] = [];

    for (let col = 1; col <= 8; col++) {
      initialPieces.push({
        type: 'pawn',
        color: 'white',
        position: { row: 2, col },
        hasMoved: false,
      });
    }

    initialPieces.push(
      { type: 'rook', color: 'white', position: { row: 1, col: 1 }, hasMoved: false },
      { type: 'knight', color: 'white', position: { row: 1, col: 2 }, hasMoved: false },
      { type: 'bishop', color: 'white', position: { row: 1, col: 3 }, hasMoved: false },
      { type: 'queen', color: 'white', position: { row: 1, col: 4 }, hasMoved: false },
      { type: 'king', color: 'white', position: { row: 1, col: 5 }, hasMoved: false },
      { type: 'bishop', color: 'white', position: { row: 1, col: 6 }, hasMoved: false },
      { type: 'knight', color: 'white', position: { row: 1, col: 7 }, hasMoved: false },
      { type: 'rook', color: 'white', position: { row: 1, col: 8 }, hasMoved: false },
    );

    for (let col = 1; col <= 8; col++) {
      initialPieces.push({
        type: 'pawn',
        color: 'black',
        position: { row: 7, col },
        hasMoved: false,
      });
    }

    initialPieces.push(
      { type: 'rook', color: 'black', position: { row: 8, col: 1 }, hasMoved: false },
      { type: 'knight', color: 'black', position: { row: 8, col: 2 }, hasMoved: false },
      { type: 'bishop', color: 'black', position: { row: 8, col: 3 }, hasMoved: false },
      { type: 'queen', color: 'black', position: { row: 8, col: 4 }, hasMoved: false },
      { type: 'king', color: 'black', position: { row: 8, col: 5 }, hasMoved: false },
      { type: 'bishop', color: 'black', position: { row: 8, col: 6 }, hasMoved: false },
      { type: 'knight', color: 'black', position: { row: 8, col: 7 }, hasMoved: false },
      { type: 'rook', color: 'black', position: { row: 8, col: 8 }, hasMoved: false },
    );

    pieces.value = initialPieces;
  };

  const getPieceAt = (position: Position): ChessPiece | null => {
    return (
      pieces.value.find(
        (piece) => piece.position.row === position.row && piece.position.col === position.col,
      ) || null
    );
  };

  const isValidPosition = (position: Position): boolean => {
    return position.row >= 1 && position.row <= 8 && position.col >= 1 && position.col <= 8;
  };

  const isEmptyPosition = (position: Position): boolean => {
    return getPieceAt(position) === null;
  };

  const isEnemyPiece = (position: Position, color: PieceColor): boolean => {
    const piece = getPieceAt(position);
    return piece !== null && piece.color !== color;
  };

  const isCaptureMove = (position: Position): boolean => {
    return !isEmptyPosition(position);
  };

  const getValidMoves = (piece: ChessPiece): Position[] => {
    const moves: Position[] = [];

    switch (piece.type) {
      case 'pawn':
        moves.push(...getPawnMoves(piece));
        break;
      case 'rook':
        moves.push(...getRookMoves(piece));
        break;
      case 'knight':
        moves.push(...getKnightMoves(piece));
        break;
      case 'bishop':
        moves.push(...getBishopMoves(piece));
        break;
      case 'queen':
        moves.push(...getQueenMoves(piece));
        break;
      case 'king':
        moves.push(...getKingMoves(piece));
        break;
    }

    return moves;
  };

  const getPawnMoves = (pawn: ChessPiece): Position[] => {
    const moves: Position[] = [];
    const direction = pawn.color === 'white' ? 1 : -1;
    const startRow = pawn.color === 'white' ? 2 : 7;

    const forwardPos = { row: pawn.position.row + direction, col: pawn.position.col };
    if (isValidPosition(forwardPos) && isEmptyPosition(forwardPos)) {
      moves.push(forwardPos);

      if (pawn.position.row === startRow) {
        const doublePos = { row: pawn.position.row + 2 * direction, col: pawn.position.col };
        if (isValidPosition(doublePos) && isEmptyPosition(doublePos)) {
          moves.push(doublePos);
        }
      }
    }

    const diagonalLeft = { row: pawn.position.row + direction, col: pawn.position.col - 1 };
    const diagonalRight = { row: pawn.position.row + direction, col: pawn.position.col + 1 };

    if (isValidPosition(diagonalLeft) && isEnemyPiece(diagonalLeft, pawn.color)) {
      moves.push(diagonalLeft);
    }
    if (isValidPosition(diagonalRight) && isEnemyPiece(diagonalRight, pawn.color)) {
      moves.push(diagonalRight);
    }

    return moves;
  };

  const getRookMoves = (rook: ChessPiece): Position[] => {
    return getLinearMoves(rook, [
      { row: -1, col: 0 },
      { row: 1, col: 0 },
      { row: 0, col: -1 },
      { row: 0, col: 1 },
    ]);
  };

  const getKnightMoves = (knight: ChessPiece): Position[] => {
    const moves: Position[] = [];
    const knightMoves = [
      { row: -2, col: -1 },
      { row: -2, col: 1 },
      { row: -1, col: -2 },
      { row: -1, col: 2 },
      { row: 1, col: -2 },
      { row: 1, col: 2 },
      { row: 2, col: -1 },
      { row: 2, col: 1 },
    ];

    for (const move of knightMoves) {
      const newPos = {
        row: knight.position.row + move.row,
        col: knight.position.col + move.col,
      };
      if (
        isValidPosition(newPos) &&
        (isEmptyPosition(newPos) || isEnemyPiece(newPos, knight.color))
      ) {
        moves.push(newPos);
      }
    }

    return moves;
  };

  const getBishopMoves = (bishop: ChessPiece): Position[] => {
    return getLinearMoves(bishop, [
      { row: -1, col: -1 },
      { row: -1, col: 1 },
      { row: 1, col: -1 },
      { row: 1, col: 1 },
    ]);
  };

  const getQueenMoves = (queen: ChessPiece): Position[] => {
    return [...getRookMoves(queen), ...getBishopMoves(queen)];
  };

  const getKingMoves = (king: ChessPiece): Position[] => {
    const moves: Position[] = [];
    const kingMoves = [
      { row: -1, col: -1 },
      { row: -1, col: 0 },
      { row: -1, col: 1 },
      { row: 0, col: -1 },
      { row: 0, col: 1 },
      { row: 1, col: -1 },
      { row: 1, col: 0 },
      { row: 1, col: 1 },
    ];

    for (const move of kingMoves) {
      const newPos = {
        row: king.position.row + move.row,
        col: king.position.col + move.col,
      };
      if (
        isValidPosition(newPos) &&
        (isEmptyPosition(newPos) || isEnemyPiece(newPos, king.color))
      ) {
        moves.push(newPos);
      }
    }

    return moves;
  };

  const getLinearMoves = (
    piece: ChessPiece,
    directions: { row: number; col: number }[],
  ): Position[] => {
    const moves: Position[] = [];

    for (const direction of directions) {
      let currentRow = piece.position.row + direction.row;
      let currentCol = piece.position.col + direction.col;

      while (isValidPosition({ row: currentRow, col: currentCol })) {
        const currentPos = { row: currentRow, col: currentCol };
        const pieceAtPos = getPieceAt(currentPos);

        if (pieceAtPos === null) {
          moves.push(currentPos);
        } else {
          if (pieceAtPos.color !== piece.color) {
            moves.push(currentPos);
          }
          break;
        }

        currentRow += direction.row;
        currentCol += direction.col;
      }
    }

    return moves;
  };

  const selectPiece = (position: Position) => {
    const piece = getPieceAt(position);

    if (piece && piece.color === currentTurn.value) {
      selectedPiece.value = piece;
      validMoves.value = getValidMoves(piece);
    } else {
      clearSelection();
    }
  };

  const canPromotePawn = (pawn: ChessPiece): boolean => {
    if (pawn.type !== 'pawn') return false;

    return (
      (pawn.color === 'white' && pawn.position.row === 8) ||
      (pawn.color === 'black' && pawn.position.row === 1)
    );
  };

  const isKingInCheck = (color: PieceColor): boolean => {
    const king = pieces.value.find((p) => p.type === 'king' && p.color === color);
    if (!king) return false;

    const enemyPieces = pieces.value.filter((p) => p.color !== color);
    for (const piece of enemyPieces) {
      const moves = getValidMoves(piece);
      if (moves.some((move) => move.row === king.position.row && move.col === king.position.col)) {
        return true;
      }
    }
    return false;
  };

  const promotePawn = (pawn: ChessPiece) => {
    if (canPromotePawn(pawn)) {
      const pieceIndex = pieces.value.findIndex((p) => p === pawn);
      if (pieceIndex !== -1) {
        const piece = pieces.value[pieceIndex];
        if (piece) {
          piece.type = 'queen';
          piece.isPromoted = true;
          promotionPawn.value = null;
        }
      }
    }
  };

  const movePiece = (targetPosition: Position) => {
    if (!selectedPiece.value) return;

    const validMove = validMoves.value.find(
      (move) => move.row === targetPosition.row && move.col === targetPosition.col,
    );

    if (validMove) {
      const fromPosition = { ...selectedPiece.value.position };
      const targetPiece = getPieceAt(targetPosition);
      const isCapture = !!targetPiece;
      const isPromotion =
        selectedPiece.value.type === 'pawn' && canPromotePawn(selectedPiece.value);

      if (targetPiece) {
        capturedPiece.value = targetPiece;
        isCapturing.value = true;
        dyingPieces.value.push(targetPiece);

        setTimeout(() => {
          pieces.value = pieces.value.filter((p) => p !== targetPiece);
          isCapturing.value = false;
          capturedPiece.value = null;
          dyingPieces.value = dyingPieces.value.filter((p) => p !== targetPiece);
        }, 800);
      }

      movingPieces.value.push(selectedPiece.value);

      selectedPiece.value.position = { ...targetPosition };
      selectedPiece.value.hasMoved = true;

      setTimeout(() => {
        movingPieces.value = movingPieces.value.filter((p) => p !== selectedPiece.value);
      }, 600);

      const opponentColor = currentTurn.value === 'white' ? 'black' : 'white';
      const isCheck = isKingInCheck(opponentColor);

      gameStats.value.totalMoves++;
      if (isCheck) {
        gameStats.value.checks++;
      }

      if (targetPiece) {
        capturedPieces.value.push(targetPiece);
        gameStats.value.captures++;

        if (targetPiece.type === 'king') {
          gameStats.value.gameEndTime = Date.now();
          winner.value = currentTurn.value;
          showVictoryModal.value = true;
          gameOver.value = true;
        }
      }

      const notification: MoveNotification = {
        piece: { ...selectedPiece.value },
        from: fromPosition,
        to: targetPosition,
        isCapture,
        capturedPiece: targetPiece,
        isPromotion,
        isCheck,
        timestamp: Date.now(),
      };
      addMoveNotification(notification);

      if (isPromotion) {
        promotionPawn.value = selectedPiece.value;
        gameStats.value.promotions++;
        setTimeout(() => {
          promotePawn(selectedPiece.value!);
        }, 500);
      }

      currentTurn.value = currentTurn.value === 'white' ? 'black' : 'white';

      clearSelection();
    }
  };

  const clearSelection = () => {
    selectedPiece.value = null;
    validMoves.value = [];
  };

  const isValidMove = (position: Position): boolean => {
    return validMoves.value.some((move) => move.row === position.row && move.col === position.col);
  };

  const isValidCaptureMove = (position: Position): boolean => {
    return isValidMove(position) && isCaptureMove(position);
  };

  const isSelectedPiece = (position: Position): boolean => {
    return (
      selectedPiece.value?.position.row === position.row &&
      selectedPiece.value?.position.col === position.col
    );
  };

  const isCapturingPiece = (position: Position): boolean => {
    return (
      isCapturing.value &&
      capturedPiece.value?.position.row === position.row &&
      capturedPiece.value?.position.col === position.col
    );
  };

  const isDyingPiece = (position: Position): boolean => {
    return dyingPieces.value.some(
      (piece) => piece.position.row === position.row && piece.position.col === position.col,
    );
  };

  const isMovingPiece = (position: Position): boolean => {
    return movingPieces.value.some(
      (piece) => piece.position.row === position.row && piece.position.col === position.col,
    );
  };

  const isPromotingPawn = (position: Position): boolean => {
    return (
      promotionPawn.value?.position.row === position.row &&
      promotionPawn.value?.position.col === position.col
    );
  };

  const isPromotedQueen = (position: Position): boolean => {
    const piece = getPieceAt(position);
    return piece?.type === 'queen' && piece.isPromoted === true;
  };

  const getPromotedQueensCount = (color: PieceColor): number => {
    return pieces.value.filter(
      (p) => p.type === 'queen' && p.color === color && p.isPromoted === true,
    ).length;
  };

  const getPromotedQueens = (): ChessPiece[] => {
    return pieces.value.filter((p) => p.type === 'queen' && p.isPromoted === true);
  };

  const positionToNotation = (position: Position): string => {
    const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];
    return `${files[position.col - 1]}${ranks[position.row - 1]}`;
  };

  const notationToPosition = (notation: string): Position => {
    const files = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
    const ranks = ['8', '7', '6', '5', '4', '3', '2', '1'];
    const file = notation[0];
    const rank = notation[1];
    return {
      row: ranks.indexOf(rank || '1') + 1,
      col: files.indexOf(file || 'a') + 1,
    };
  };

  const addMoveNotification = (notification: MoveNotification) => {
    moveNotifications.value.unshift(notification);
    if (moveNotifications.value.length > 15) {
      moveNotifications.value = moveNotifications.value.slice(0, 15);
    }
  };

  const clearNotifications = () => {
    moveNotifications.value = [];
  };

  const toggleCoordinates = () => {
    showCoordinates.value = !showCoordinates.value;
  };

  const getGameTime = (): number => {
    if (gameOver.value && gameStats.value.gameEndTime) {
      return gameStats.value.gameEndTime - gameStats.value.gameStartTime;
    }
    return Date.now() - gameStats.value.gameStartTime;
  };

  const formatGameTime = (): string => {
    const elapsed = getGameTime();
    const minutes = Math.floor(elapsed / 60000);
    const seconds = Math.floor((elapsed % 60000) / 1000);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const getGameStats = () => {
    return gameStats.value;
  };

  const closeVictoryModal = () => {
    showVictoryModal.value = false;
    winner.value = null;
  };

  const resetGame = () => {
    initializeBoard();
    clearSelection();
    currentTurn.value = 'white';
    gameOver.value = false;
    capturedPieces.value = [];
    dyingPieces.value = [];
    movingPieces.value = [];
    moveNotifications.value = [];
    gameStats.value = {
      totalMoves: 0,
      captures: 0,
      promotions: 0,
      checks: 0,
      gameStartTime: Date.now(),
      gameEndTime: null,
    };
    showVictoryModal.value = false;
    winner.value = null;
  };

  return {
    // State
    pieces,
    selectedPiece,
    validMoves,
    currentTurn,
    gameOver,
    capturedPiece,
    isCapturing,
    promotionPawn,

    // Actions
    initializeBoard,
    selectPiece,
    movePiece,
    clearSelection,
    getPieceAt,
    isValidMove,
    isValidCaptureMove,
    isSelectedPiece,
    isCapturingPiece,
    isDyingPiece,
    isMovingPiece,
    canPromotePawn,
    promotePawn,
    isPromotingPawn,
    isPromotedQueen,
    getPromotedQueensCount,
    getPromotedQueens,
    moveNotifications,
    showCoordinates,
    capturedPieces,
    positionToNotation,
    notationToPosition,
    addMoveNotification,
    clearNotifications,
    toggleCoordinates,
    isKingInCheck,
    getGameTime,
    formatGameTime,
    getGameStats,
    closeVictoryModal,
    resetGame,
    showVictoryModal,
    winner,
  };
});
