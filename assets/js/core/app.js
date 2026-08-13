import UIHandler from '../ui/ui.handler.js';
import { APP_CONFIG } from './config.js';
import { logError, isValidDetection } from './utils.js';
import CameraService from '../services/camera.service.js';
import DetectionService from '../services/detection.service.js';
import FunFactService from '../services/facts.service.js';

class RootFactsApp {
	constructor() {
		this.detector = null;
		this.camera = null;
		this.funFactGenerator = null;
		this.ui = new UIHandler();
		this.isRunning = false;
		this.currentLoopId = null;
		this.config = APP_CONFIG;
		this.currentFunFact = '';
		this.currentTone = 'normal';
		this.lastDetectedResult = null;

		this.ui.disableButton();

		this.bindEvents();
		this.init();
		this.registerServiceWorker();
	}

	bindEvents() {
		this.ui.bindEvents({
			onToggleCamera: () => this.toggleCamera(),
			onCameraChange: () => this.onCameraChange(),
			onFPSChange: (fps) => this.handleFPSChange(fps),
			onCopy: () => this.handleCopy(),
			onToneChange: (tone) => this.handleToneChange(tone)
		});
	}

	handleFPSChange(fps) {
		if (this.camera && typeof this.camera.setFPS === 'function') {
			this.camera.setFPS(fps);
		}
	}

	async handleCopy() {
		const text = this.ui.getFunFactText();
		if (text && text !== 'Fakta menarik akan muncul di sini...' && text !== 'Fakta tidak tersedia') {
			try {
				await navigator.clipboard.writeText(text);
				this.ui.setCopyButtonCopied();
				setTimeout(() => this.ui.resetCopyButton(), 2000);
			} catch (err) {
				logError('Gagal menyalin teks', err);
			}
		}
	}

	async handleToneChange(tone) {
		this.currentTone = tone;
		if (this.lastDetectedResult) {
			await this.generateAndShowResults(this.lastDetectedResult);
		}
	}
	
	async init() {
		try {
			this.ui.updateHeaderStatus('Memuat model...', true);
			this.detector = new DetectionService();
			this.camera = new CameraService();
			this.funFactGenerator = new FunFactService();

			// Load fast 2MB detection model first
			await this.detector.loadModel();
			
			// Enable camera button immediately!
			this.ui.enableButton();
			this.ui.updateHeaderStatus('Siap', false);

			// Load 77MB LLM model in background
			this.funFactGenerator.loadModel().catch(error => {
				logError('Background LLM load warning', error);
			});
		} catch (error) {
			logError('Gagal menginisialisasi aplikasi', error);
			this.ui.updateHeaderStatus('Error', false);
			this.ui.showError(`Gagal menginisialisasi: ${error.message}`);
			this.ui.disableButton();
		}
	}

	registerServiceWorker() {
		if ('serviceWorker' in navigator) {
			window.addEventListener('load', () => {
				navigator.serviceWorker.register('/sw.js').then(registration => {
					registration.update();
					console.log('SW registered & updated: ', registration);
				}).catch(registrationError => {
					console.log('SW registration failed: ', registrationError);
				});
			});
		}
	}

	async toggleCamera() {
		if (this.isRunning) {
			this.stopDetection();
			this.stopCamera();
			this.ui.updateCameraUI(false);
		} else {
			try {
				await this.startCamera();
				this.startDetection();
				this.ui.updateCameraUI(true);
			} catch (error) {
				logError('Toggle camera failed', error);
				this.ui.showError(error.message || 'Gagal menyalakan kamera');
			}
		}
	}

	onCameraChange() {
		if (this.isRunning) {
			this.stopCamera();
			this.startCamera();
		}
	}

	async startCamera() {
		const deviceId = this.ui.cameraSelect.value;
		await this.camera.startCamera(deviceId);
		
		const cameras = await this.camera.loadCameras();
		if (cameras && cameras.length > 0 && cameras[0].label) {
			const currentSelected = this.ui.cameraSelect.value;
			if (this.ui.cameraSelect.options.length <= 2 || !this.ui.cameraSelect.options[0].text.includes(cameras[0].label)) {
				this.ui.populateCameraOptions(cameras);
				if (cameras.some(c => c.deviceId === currentSelected)) {
					this.ui.cameraSelect.value = currentSelected;
				} else if (deviceId === 'front' || deviceId === 'default') {
					this.ui.cameraSelect.value = cameras[0].deviceId;
				}
			}
		}
	}

	stopCamera() {
		this.camera.stopCamera();
	}

	startDetection() {
		this.isRunning = true;
		const loopId = Date.now();
		this.currentLoopId = loopId;
		this.detectLoop(loopId);
	}

	stopDetection() {
		this.isRunning = false;
		this.currentLoopId = null;
	}

	async detectLoop(loopId) {
		if (!this.isRunning || this.currentLoopId !== loopId) return;

		try {
			if (this.camera.isReady()) {
				const prediction = await this.detector.predict(this.camera.video);
				if (isValidDetection(prediction)) {
					this.stopDetection();
					await this.generateAndShowResults(prediction);
					return;
				}
			}
		} catch (error) {
			logError('Detection error in loop', error);
		}

		setTimeout(() => this.detectLoop(loopId), this.config.detectionRetryInterval);
	}

	async generateAndShowResults(detectionResult) {
		this.lastDetectedResult = detectionResult;
		try {
			this.ui.showResults(detectionResult, null);
			const factData = await this.funFactGenerator.generateFunFact(detectionResult.className, this.currentTone);
			this.ui.updateFunFactState('success', factData);
		} catch (error) {
			logError('Gagal menampilkan hasil', error);
			this.ui.updateFunFactState('error');
		}
	}
}

document.addEventListener('DOMContentLoaded', () => {
	const app = new RootFactsApp();

	if (typeof lucide !== 'undefined') {
		lucide.createIcons();
	}
});

export default RootFactsApp;
