import { logError } from '../core/utils.js';

class DetectionService {
	constructor() {
		this.model = null;
		this.labels = [];
		this.config = null;
	}

	async loadModel() {
		try {
			await tf.ready();
			this.model = await tf.loadLayersModel('./model/model.json');
			const metadataResponse = await fetch('./model/metadata.json');
			const metadata = await metadataResponse.json();
			if (!metadata || !metadata.labels || !Array.isArray(metadata.labels)) {
				throw new Error('Metadata model tidak valid');
			}
			this.labels = metadata.labels;
		} catch (error) {
			logError('Failed to load model', error);
			throw new Error(`Failed to load model: ${error.message}`);
		}
	}

	async predict(imageElement) {
		try {
			return tf.tidy(() => {
				const tensor = tf.browser.fromPixels(imageElement)
					.resizeNearestNeighbor([224, 224])
					.toFloat()
					.expandDims();
				const normalized = tensor.div(127.5).sub(1);
				const predictions = this.model.predict(normalized);
				const data = predictions.dataSync();
				const topClass = data.indexOf(Math.max(...data));
				const confidence = Math.round(data[topClass] * 100);
				return {
					className: this.labels[topClass],
					confidence: confidence,
					isValid: true
				};
			});
		} catch (error) {
			logError('Prediction error', error);
			throw new Error(`Prediksi gagal: ${error.message}`);
		} finally {
		}
	}

	isLoaded() {
		return this.model !== null;
	}
}

export default DetectionService;
