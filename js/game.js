import { Game } from "./engine/Game.js";
import { BootLevel } from "./levels/BootLevel.js";
import { HUD } from "./ui/HUD.js";

/**
 * AMBER CENTRIFUGE (G1288)
 * Application Entry Point
 */
const canvas = document.getElementById("gameCanvas");
const game = new Game(canvas);

game.setUI(new HUD());
game.loadLevel(new BootLevel());
game.start();
