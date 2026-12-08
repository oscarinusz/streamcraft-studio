import { getThemeById } from '../themes.js';
import { generateChatBoxThemeHtml, generateStreamElementsCss } from './chat-box-theme.js';
import { generateGoalBarHtml } from './goal-bar.js';
import { generateLiveTickerHtml } from './live-ticker.js';
import { generateSceneScreenHtml } from './scene-screen.js';
import { generateSocialRotatorHtml } from './social-rotator.js';
import { generateSubathonTimerHtml } from './subathon-timer.js';
import { generateWebcamFrameHtml } from './webcam-frame.js';

export const WIDGETS = [
  {
    id: 'scene-screen',
    fileSlug: 'scene-screen',
    nameEn: 'Animated Scene Screen',
    nameEs: 'Pantalla de Escena Animada',
    recommendedSize: '1920 × 1080',
    transparent: false,
    descriptionEn: 'Full-canvas animated Starting Soon / BRB / Ending scene with live countdown timer.',
    descriptionEs: 'Pantalla completa animada (Inicio / Descanso / Despedida) con temporizador en vivo.',
    generator: generateSceneScreenHtml,
  },
  {
    id: 'goal-bar',
    fileSlug: 'goal-bar',
    nameEn: 'Shimmer Goal Bar',
    nameEs: 'Barra de Objetivos',
    recommendedSize: '800 × 160',
    transparent: true,
    descriptionEn: 'Transparent OBS follower/sub goal progress bar with celebration state and URL overrides.',
    descriptionEs: 'Barra transparente de seguidores/subs con brillo animado y parámetros por URL.',
    generator: generateGoalBarHtml,
  },
  {
    id: 'social-rotator',
    fileSlug: 'social-rotator',
    nameEn: 'Social Handle Rotator',
    nameEs: 'Rotador de Redes Sociales',
    recommendedSize: '520 × 110',
    transparent: true,
    descriptionEn: 'Smooth animated pill cycling your Twitch, YouTube, X, Discord, TikTok & Instagram.',
    descriptionEs: 'Tarjeta transparente rotatoria para tus cuentas de Twitch, YouTube, X, Discord y más.',
    generator: generateSocialRotatorHtml,
  },
  {
    id: 'webcam-frame',
    fileSlug: 'webcam-frame',
    nameEn: 'Glowing Webcam Frame',
    nameEs: 'Marco de Cámara Animado',
    recommendedSize: '1280 × 720',
    transparent: true,
    descriptionEn: 'Transparent-center animated border frame with pulsing LIVE pill and custom nameplate.',
    descriptionEs: 'Marco luminoso con centro transparente, indicador LIVE y placa personalizable.',
    generator: generateWebcamFrameHtml,
  },
  {
    id: 'subathon-timer',
    fileSlug: 'subathon-timer',
    nameEn: 'Subathon & Pomodoro Timer',
    nameEs: 'Temporizador Subathon / Pomodoro',
    recommendedSize: '640 × 180',
    transparent: true,
    descriptionEn: 'Transparent HH:MM:SS timer overlay with hover Pause/+5m hotbar for Subathons & Study streams.',
    descriptionEs: 'Reloj HH:MM:SS transparente con controles Pause/+5m para Subathons y streams de estudio.',
    generator: generateSubathonTimerHtml,
  },
  {
    id: 'live-ticker',
    fileSlug: 'live-ticker',
    nameEn: 'Broadcast Live Ticker',
    nameEs: 'Barra Ticker de Noticias',
    recommendedSize: '1920 × 76',
    transparent: true,
    descriptionEn: 'Smooth bottom news/schedule marquee bar with customizable badge & pipe-separated alerts.',
    descriptionEs: 'Barra inferior tipo teletipo con insignia y mensajes continuos configurables.',
    generator: generateLiveTickerHtml,
  },
  {
    id: 'chat-box-theme',
    fileSlug: 'chat-box-theme',
    nameEn: 'Themed Chat Box + CSS',
    nameEs: 'Caja de Chat Animada + CSS',
    recommendedSize: '480 × 620',
    transparent: true,
    descriptionEn: 'Live animated chat preview + matching Custom CSS included for StreamElements & Streamlabs.',
    descriptionEs: 'Vista previa de chat animada + archivo CSS listo para pegar en StreamElements/Streamlabs.',
    generator: generateChatBoxThemeHtml,
  },
];

export function getWidgetById(widgetId) {
  return WIDGETS.find((w) => w.id === widgetId) || WIDGETS[0];
}

/**
 * Generates a standalone OBS HTML document for a given widgetId + themeId + custom options.
 */
export function generateWidgetHtml(widgetId, themeId, customOptions = {}) {
  const widget = getWidgetById(widgetId);
  const theme = getThemeById(themeId);
  return widget.generator(theme, customOptions);
}

export { generateStreamElementsCss };
