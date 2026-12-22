import { Game } from "./engine/Game.js";
import { AudioManager } from "./engine/AudioManager.js";
import { HUD } from "./ui/HUD.js";
import { MainMenu } from "./ui/MainMenu.js";

/**
 * AMBER CENTRIFUGE (G1288)
 * Application Entry Point
 */
const canvas = document.getElementById("gameCanvas");
const game = new Game(canvas);

game.setAudio(new AudioManager());
game.setUI(new HUD());
game.setMenu(new MainMenu(game));
game.openMainMenu();
game.start();
