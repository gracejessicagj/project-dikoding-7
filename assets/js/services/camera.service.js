import {
	getCameraErrorMessage,
	logError
} from '../core/utils.js';

class CameraService {
	constructor() {
		this.stream = null;
		this.video = null;
		this.canvas = null;
		this.config = null;

		this.initializeElements();
		this.init();
	}

	initializeElements() {
		this.video = document.getElementById('videoElement');
		this.canvas = document.getElementById('canvasElement');
	}

	async init() {
		await this.loadCameras();
	}

	async loadCameras() {
		try {
			const devices = await navigator.mediaDevices.enumerateDevices();
			const videoDevices = devices.filter(device => device.kind === 'videoinput');
			if (videoDevices.length === 0) {
				throw new Error('Tidak ada kamera ditemukan');
			}
			this.cameras = videoDevices;
			return videoDevices;
		} catch (error) {
			logError('Gagal memuat kamera', error);
			throw new Error(`Akses kamera gagal: ${error.message}`);
		}
	}

	async startCamera(deviceId = null) {
		try {
			const constraints = deviceId && deviceId !== 'front' && deviceId !== 'default' 
				? { video: { deviceId: { exact: deviceId } } } 
				: { video: { facingMode: deviceId === 'front' ? 'user' : 'environment' } };
			
			this.stream = await navigator.mediaDevices.getUserMedia(constraints);
			this.video.srcObject = this.stream;
			return new Promise((resolve) => {
				this.video.onloadedmetadata = () => {
					resolve();
				};
			});
		} catch (error) {
			// Fallback: If any specific facingMode fails, try getting any available camera
			try {
				this.stream = await navigator.mediaDevices.getUserMedia({
					video: true
				});
				this.video.srcObject = this.stream;
				return new Promise((resolve) => {
					this.video.onloadedmetadata = () => {
						resolve();
					};
				});
			} catch (fallbackError) {
				logError('Gagal memulai kamera (fallback)', fallbackError);
				const errorMessage = getCameraErrorMessage(fallbackError);
				throw new Error(errorMessage);
			}
		}
	}

	stopCamera() {
		if (this.stream) {
			this.stream.getTracks().forEach(track => track.stop());
			this.stream = null;
		}
		if (this.video) {
			this.video.srcObject = null;
		}
	}

	setFPS(fps) {}

	isActive() {
		return this.stream !== null && this.stream.active;
	}

	isReady() {
		return this.video && this.video.readyState >= 2;
	}
}

export default CameraService;
