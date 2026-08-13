import { logError } from '../core/utils.js';
import { pipeline, env } from 'https://cdn.jsdelivr.net/npm/@xenova/transformers@2.17.2';

env.allowLocalModels = false;
if (env.backends && env.backends.onnx) {
	env.backends.onnx.webgpu = false;
}

class FunFactService {
	constructor() {
		this.generator = null;
		this.isModelLoaded = false;
		this.isGenerating = false;
		this.loadingPromise = null;
		this.config = null;
		this.currentBackend = null;
	}

	async loadModel() {
		if (this.isModelLoaded) return;
		if (!this.loadingPromise) {
			this.loadingPromise = (async () => {
				try {
					env.allowLocalModels = false;
					this.generator = await pipeline('text2text-generation', 'Xenova/LaMini-Flan-T5-77M');
					this.isModelLoaded = true;
				} catch (error) {
					logError('Error loading Transformers.js model', error);
					this.loadingPromise = null;
					throw new Error(`Failed to load FunFact model: ${error.message}`);
				}
			})();
		}
		return this.loadingPromise;
	}

	async generateFunFact(vegetable, tone = 'normal') {
		if (!this.isModelLoaded) {
			await this.loadModel();
		}

		if (this.isGenerating) {
			throw new Error('Generating fun fact, please wait...');
		}

		if (!vegetable || typeof vegetable !== 'string') {
			throw new Error('Valid vegetable name required');
		}

		const safeVegetable = vegetable.replace(/[^a-zA-Z0-9 ]/g, "").trim().substring(0, 50);

		try {
			this.isGenerating = true;
			
			let prompt = '';
			switch (tone) {
				case 'funny':
					prompt = `Give me a funny, hilarious, and witty fun fact about the vegetable ${safeVegetable}. Keep it under 2 sentences.`;
					break;
				case 'professional':
					prompt = `Give me a professional, educational, and historical fact about the vegetable ${safeVegetable}. Keep it under 2 sentences.`;
					break;
				case 'casual':
					prompt = `Give me a casual, friendly, and cool fun fact about the vegetable ${safeVegetable}. Keep it under 2 sentences.`;
					break;
				default:
					prompt = `Give me a short, unique, and interesting fun fact about the vegetable ${safeVegetable}. Keep it under 2 sentences.`;
					break;
			}
			
			const output = await this.generator(prompt, {
				max_new_tokens: 120,
				temperature: 0.7,
				top_p: 0.9,
				repetition_penalty: 1.2,
				do_sample: true
			});
			
			let text = output && output[0] && output[0].generated_text ? output[0].generated_text.trim() : '';
			
			// Sanitize any non-English/Chinese characters if model hallucinates
			text = text.replace(/[\u4e00-\u9fa5]/g, '').replace(/\s+/g, ' ').trim();

			if (!text || text.length < 5) {
				text = `The ${safeVegetable} is a fascinating vegetable packed with essential nutrients, vitamins, and unique natural qualities.`;
			}

			return { funFact: text };
		} catch (error) {
			logError('Error generating fun fact', error);
			throw new Error(`Failed to generate fun fact: ${error.message}`);
		} finally {
			this.isGenerating = false;
		}
	}

	isReady() {
		return this.isModelLoaded && !this.isGenerating;
	}
}

export default FunFactService;
