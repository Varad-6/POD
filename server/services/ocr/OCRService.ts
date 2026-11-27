/**
 * Centralized OCR Service Orchestrator
 * Active Provider: Anthropic Claude Vision API (with automatic fallback to OpenAI Vision API)
 * Tesseract is deprecated and removed from active pipeline.
 */
import { existsSync, statSync, readFileSync } from 'fs';
import { createHash } from 'crypto';
import { ExtractedInvoiceData } from './types.js';
import { AnthropicProvider } from './AnthropicProvider.js';
import { OpenAIProvider } from './OpenAIProvider.js';

export class OCRService {
  private static anthropicProvider = new AnthropicProvider();
  private static openAIProvider = new OpenAIProvider();

  /**
   * Validate file before processing
   */
  static validateFile(filePath: string, mimeType?: string): { valid: boolean; error?: string } {
    if (!existsSync(filePath)) {
      return { valid: false, error: 'File does not exist' };
    }

    const stats = statSync(filePath);
    if (stats.size === 0) {
      return { valid: false, error: 'File is empty (0 bytes)' };
    }

    const MAX_SIZE_BYTES = 15 * 1024 * 1024; // 15MB
    if (stats.size > MAX_SIZE_BYTES) {
      return { valid: false, error: `File size (${(stats.size / (1024*1024)).toFixed(1)}MB) exceeds 15MB limit` };
    }

    const allowedMimes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
    if (mimeType && !allowedMimes.includes(mimeType.toLowerCase())) {
      return { valid: false, error: `Unsupported file type: ${mimeType}. Please upload a PDF, PNG, or JPG.` };
    }

    return { valid: true };
  }

  /**
   * Main entry point to process any invoice file
   * Active Path: Anthropic Claude Vision API (fallback to OpenAI)
   */
  static async processInvoice(filePath: string, mimeType: string, originalFileName?: string, contextOrderNo?: string): Promise<ExtractedInvoiceData> {
    const validation = this.validateFile(filePath, mimeType);
    if (!validation.valid) {
      const fileHash = existsSync(filePath) ? createHash('sha256').update(readFileSync(filePath)).digest('hex') : '';
      return {
        invoiceNumber: null,
        invoiceDate: null,
        vendorName: null,
        vendorGstin: null,
        poNumber: null,
        deliveryNumber: null,
        vehicleNumber: null,
        subtotalAmount: null,
        taxAmount: null,
        totalAmount: null,
        currency: 'ZAR',
        lineItems: [],
        ocrProvider: 'ANTHROPIC',
        rawText: '',
        confidence: null as any,
        confidenceFields: {},
        processingStatus: 'FAILED',
        processedAt: new Date().toISOString(),
        processingError: validation.error,
        fileHash,
        originalFileName: originalFileName || filePath.split(/[/\\]/).pop() || 'unknown',
        fileSizeBytes: existsSync(filePath) ? statSync(filePath).size : 0,
        mimeType,
      };
    }

    // Check if Anthropic Claude is available
    if (await this.anthropicProvider.isAvailable()) {
      console.log('[OCRService] Processing invoice via Anthropic Claude Vision...');
      const res = await this.anthropicProvider.extract(filePath, mimeType, originalFileName, contextOrderNo);
      if (res.processingStatus !== 'FAILED') {
        return res;
      }
      console.warn('[OCRService] Anthropic extraction failed or returned empty, attempting OpenAI fallback...');
    }

    // Fallback: OpenAI Provider
    if (await this.openAIProvider.isAvailable()) {
      console.log('[OCRService] Processing invoice via OpenAI Vision...');
      return await this.openAIProvider.extract(filePath, mimeType, originalFileName, contextOrderNo);
    }

    // Default to Anthropic attempt
    return await this.anthropicProvider.extract(filePath, mimeType, originalFileName, contextOrderNo);
  }
}
