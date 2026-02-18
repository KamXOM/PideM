import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { z } from 'zod';
import fs from 'fs';
import path from 'path';

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: {"API_KEYINIZI_GIRIN"},
  baseURL: "https://generativelanguage.googleapis.com/v1beta/openai/"
});

// Define the Zod schema for pide type detection (first call)
const PideTypeResultSchema = z.object({
  detectedTypes: z.array(z.string()).describe("Array of detected pide types"),
  confidence: z.number().min(0).max(100).describe("Confidence percentage (0-100) of the type detection"),
  explanation: z.string().describe("Brief explanation of why these types were detected in Turkish")
});

// Define the Zod schema for quality analysis (second call)
const QualityAnalysisResultSchema = z.object({
  detectedIssues: z.array(z.string()).describe("List of quality issues found in the pide"),
  isQualityOk: z.boolean().describe("Whether the pide meets quality standards"),
  confidence: z.number().min(0).max(100).describe("Confidence percentage (0-100) of the quality analysis"),
  explanation: z.string().describe("Detailed explanation of the quality analysis in Turkish")
});

// Type definitions
type PideTypeResult = z.infer<typeof PideTypeResultSchema>;
type QualityAnalysisResult = z.infer<typeof QualityAnalysisResultSchema>;

// Pide standards data
const pideStandards = {
  'Kıymalı Pide': [
    'Eksik döşeme',
    'Eşit döşenmeme (Homojen Dağılım)',
    'Pide kenar açılması',
    'Kabarma problemi',
    'Dilim sayısı (16 dilim)',
    'Boyut problemi (17*45 cm)',
    'Pide kenar yanması'
  ],
  'Kuşbaşılı Pide': [
    'Eksik döşeme',
    'Eşit döşenmeme (Homojen Dağılım)',
    'Pide kenar açılması',
    'Kabarma problemi',
    'Dilim sayısı (16 dilim)',
    'Domates diriliği',
    'Et oranı miktarı',
    'Boyut problemi (17*45 cm)',
    'Pide kenar yanması',
    'Peynir Dağılımı homojen'
  ],
  'Tavuklu Pide': [
    'Eksik döşeme',
    'Eşit döşenmeme (Homojen Dağılım)',
    'Pide kenar açılması',
    'Kabarma problemi',
    'Dilim sayısı (16 dilim)',
    'Boyut problemi (17*45 cm)',
    'Pide kenar yanması',
    'Peynir dağılımı homojen'
  ],
  'Patatesli Pide': [
    'Eksik döşeme',
    'Eşit döşenmeme (Homojen Dağılım)',
    'Pide kenar açılması',
    'Kabarma problemi',
    'Dilim sayısı (16 dilim)',
    'Patates harcı üzerindeki yanma',
    'Harçta bulunan çarliston- soğan yanması',
    'Pide kenar yanması',
    'Boyut problemi (17*45 cm)'
  ],
  'Peynirli Pide': [
    'Eksik döşeme',
    'Eşit döşenmeme (Homojen Dağılım)',
    'Pide kenar açılması',
    'Kabarma problemi',
    'Dilim sayısı (16 dilim)',
    'Peynir yanması',
    'Peynir erime problemi',
    'Boyut problemi (17*45 cm)',
    'Pide kenar yanması'
  ],
  'Sosisli Pide': [
    'Eksik döşeme',
    'Eşit döşenmeme',
    'Pide kenar açılması',
    'Kabarma problemi',
    'Dilim sayısı (16 dilim)',
    'Boyut problemi (17*45 cm)',
    'Pide kenar yanması',
    'Sosis Yoğunluğu',
    'Zeytin Yoğunluğu'
  ],
  'Tahinli Pide': [
    'Eksik döşeme',
    'Eşit döşenmeme (Homojen Dağılım)',
    'Pide kenar açılması',
    'Kabarma problemi',
    'Dilim sayısı (7 dilim)',
    'Pide kenar yanması',
    'Harcın yanması',
    'Boyut problemi (17*45 cm)'
  ],
  'Lahmacun': [
    'Eksik döşeme',
    'Eşit döşenmeme (Homojen Dağılım)',
    'Kabarma problemi',
    'Oval dışı şekil problemi',
    'Boyut problemi (22*34 cm)'
  ],
  'Karışık Pide': [
    'Eksik döşeme',
    'Eşit döşenmeme (Homojen Dağılım)',
    'Pide kenar açılması',
    'Kabarma problemi',
    'Boyut problemi (17*45 cm)',
    'Pide kenar yanması',
  ],
  'Acılı Tavuklu Pide': [
  'Eksik döşeme',
  'Kabarma problemi',
  'Acı oranı homojen değil',
  'Dilim sayısı (16 dilim)',
  'Boyut problemi (17*45 cm)',
  'Pide kenar yanması'
  ],
  'Barbekü Tavuklu Pide': [
    'Eksik döşeme',
    'Barbekü sos dağılımı homojen değil',
    'Pide kenar açılması',
    'Dilim sayısı (16 dilim)',
    'Boyut problemi (17*45 cm)',
    'Pide kenar yanması'
  ],
  'Kavurmalı Pide': [
    'Eksik döşeme',
    'Kavurma yoğunluğu yetersiz',
    'Kabarma problemi',
    'Dilim sayısı (16 dilim)',
    'Boyut problemi (17*45 cm)',
    'Pide kenar yanması'
  ],
  'Kıymalı Patatesli Pide': [
    'Eksik döşeme',
    'Malzeme dağılımı eşit değil',
    'Patatesin diri olması',
    'Dilim sayısı (16 dilim)',
    'Boyut problemi (17*45 cm)',
    'Pide kenar yanması'
  ],
  'Kıymalı Peynirli Pide': [
    'Eksik döşeme',
    'Peynir-kıyma homojen değil',
    'Kabarma problemi',
    'Dilim sayısı (16 dilim)',
    'Boyut problemi (17*45 cm)'
  ],
  'Kuşbaşılı Peynirli Pide': [
    'Eksik döşeme',
    'Et ve peynir karışımı homojen değil',
    'Domates diriliği',
    'Dilim sayısı (16 dilim)',
    'Boyut problemi (17*45 cm)'
  ],
  'Tavuklu Patatesli Pide': [
    'Eksik döşeme',
    'Patatesin pişmemiş olması',
    'Pide kenar açılması',
    'Kabarma problemi',
    'Dilim sayısı (16 dilim)',
    'Boyut problemi (17*45 cm)'
  ]
};

// Reference image mapping
const referenceImageMap: { [key: string]: string } = {
  'Kıymalı Pide': 'Kıymalı Pidem.jpeg',
  'Kuşbaşılı Pide': 'Kuşbaşılı Pidem.jpeg',
  'Tavuklu Pide': 'Tavuklu Pidem.jpeg',
  'Patatesli Pide': 'Patatesli Pidem.jpeg',
  'Peynirli Pide': 'Peynirli Pidem.jpeg',
  'Sosisli Pide': 'Sosisli Pidem.jpg',
  'Tahinli Pide': 'Tahinli Pidem.png',
  'Lahmacun': 'Lahmacun.png',
  'Acılı Tavuklu Pide': 'Acılı Tavuklu Pidem.jpeg',
  'Barbekü Tavuklu Pide': 'Barbekü Tavuklu Pidem.jpeg',
  'Kavurmalı Pide': 'Kavurmalı Pidem.png',
  'Kıymalı Patatesli Pide': 'Kıymalı Patatesli Pidem.jpeg',
  'Kıymalı Peynirli Pide': 'Kıymalı Peynirli Pidem.jpeg',
  'Kuşbaşılı Peynirli Pide': 'Kuşbaşılı Peynirli Pidem.jpeg',
  'Tavuklu Patatesli Pide': 'Tavuklu Patatesli Pidem.jpg'
};

// Helper function to load reference image as base64
async function loadReferenceImage(pideType: string): Promise<string | null> {
  try {
    const imageName = referenceImageMap[pideType];
    if (!imageName) return null;
    
    const imagePath = path.join(process.cwd(), 'public', imageName);
    const imageBuffer = fs.readFileSync(imagePath);
    return imageBuffer.toString('base64');
  } catch (error) {
    console.error(`Failed to load reference image for ${pideType}:`, error);
    return null;
  }
}

// Helper function to get file extension from image name
function getImageMimeType(imageName: string): string {
  const ext = path.extname(imageName).toLowerCase();
  switch (ext) {
    case '.jpg':
    case '.jpeg':
      return 'image/jpeg';
    case '.png':
      return 'image/png';
    default:
      return 'image/jpeg';
  }
}

// First call: Determine pide type(s)
async function detectPideType(base64Image: string): Promise<PideTypeResult> {
  const systemPrompt = `You are a Turkish pide expert. Your only task is to identify what type(s) of pide are shown in the image.

Available pide types: ${Object.keys(pideStandards).join(', ')}

Rules:
1. Karışık pide is a mix of 3 type of pide if its 3 type just put karışık pide in the array
2. Lahmacun cannot be mixed with other pide types - it's always standalone
3. Lahmacun is a flat bread with toppings and it's round.
4. Look at the visible ingredients and toppings to determine the type(s)
5. Be confident in your detection - only include types you can clearly see evidence for
6. Don't mix kavurmalı pide with kuşbaşılı pide. The kuşbaşılı pide has tomatoes with meat and kavurmalı is meat on top of cheese.

Return the detected types as an array, your confidence level, and a brief explanation in Turkish.`;

  const response = await openai.chat.completions.create({
    model: "gemini-2.5-pro",
    messages: [
      { role: "system", content: systemPrompt },
      {
        role: "user",
        content: [
          { type: "text", text: "Bu pide görselindeki pide türünü/türlerini belirle." },
          {
            type: "image_url",
            image_url: {
              url: `data:image/jpeg;base64,${base64Image}`,
            },
          },
        ],
      },
    ],
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "pide_type_detection",
        schema: {
          type: "object",
          properties: {
            detectedTypes: {
              type: "array",
              items: { type: "string" },
              description: "Array of detected pide types"
            },
            confidence: {
              type: "number",
              minimum: 0,
              maximum: 100,
              description: "Confidence percentage (0-100) of the type detection"
            },
            explanation: {
              type: "string",
              description: "Brief explanation of why these types were detected in Turkish"
            }
          },
          required: ["detectedTypes", "confidence", "explanation"],
          additionalProperties: false
        }
      }
    },
    max_tokens: 55500,
    temperature: 0.1,
  });

  const aiResponse = response.choices[0]?.message?.content;
  if (!aiResponse) {
    throw new Error('No response from AI for type detection');
  }
  console.log('AI Ham Yanıtı (Tip Tespiti):', aiResponse);
  const parsedResponse = extractJson(aiResponse);
  return PideTypeResultSchema.parse(parsedResponse);
}

const extractJson = (text: string): any => {
  const match = text.match(/\{[\s\S]*\}/);
  if (!match) {
    throw new Error("AI yanıtında geçerli JSON bulunamadı:\n" + text);
  }

  try {
    return JSON.parse(match[0]);
  } catch (e) {
    throw new Error("JSON parse hatası:\n" + e + "\nGelen içerik:\n" + match[0]);
  }
};


// Second call: Quality analysis with reference image
async function analyzeQuality(
  base64Image: string, 
  detectedTypes: string[], 
  referenceImages: { type: string; base64: string; mimeType: string }[]
): Promise<QualityAnalysisResult> {
  
  // Combine standards for all detected types
  const relevantStandards = detectedTypes.reduce((acc, type) => {
    if (pideStandards[type as keyof typeof pideStandards]) {
      acc.push(...pideStandards[type as keyof typeof pideStandards]);
    }
    return acc;
  }, [] as string[]);

  // Remove duplicates
  const uniqueStandards = [...new Set(relevantStandards)];

  const systemPrompt = `You are a Turkish pide quality control expert. You have already identified this pide as: ${detectedTypes.join(' + ')}.

Now analyze the quality by comparing the uploaded pide image with the provided reference image(s) of good quality examples.

Quality standards to check for ${detectedTypes.join(' + ')}:
${uniqueStandards.map(standard => `- ${standard}`).join('\n')}

Important guidelines:
1. Compare the uploaded image with the reference image(s) to see what a good quality version should look like
2. Small burns on the edge of the pide are normal and not a quality issue
3. For a pide to be considered burnt, the center ingredients must be burnt
4. Dark spots on cheese are a quality issue
5. Pide's edge is open if the pastry on the edge is not touching the pide and curled up.
6. Check ingredient distribution, cooking level, shape, and overall appearance
7. Be slightly tolerant of minor visual flaws unless they significantly affect quality.
8. Aim to pass around 70% of the pides unless serious issues are present.
9. If there is a problem the isQualityOk should be false
10. If there are no problems do not include any issues in the detectedIssues array

Provide detailed analysis in Turkish with specific issues found and overall quality assessment.`;

  // Prepare messages with reference images
  const messages: Array<{
    role: "system";
    content: string;
  } | {
    role: "user";
    content: Array<{
      type: "text";
      text: string;
    } | {
      type: "image_url";
      image_url: {
        url: string;
      };
    }>;
  }> = [
    { role: "system", content: systemPrompt }
  ];

  // Add reference images
  const userContent: Array<{
    type: "text";
    text: string;
  } | {
    type: "image_url";
    image_url: {
      url: string;
    };
  }> = [
    { type: "text", text: "Referans görsel(ler) - kaliteli örnekler:" }
  ];

  referenceImages.forEach((ref) => {
    userContent.push({
      type: "image_url",
      image_url: {
        url: `data:${ref.mimeType};base64,${ref.base64}`,
      },
    });
  });

  userContent.push({ type: "text", text: "Analiz edilecek pide görseli:" });
  userContent.push({
    type: "image_url",
    image_url: {
      url: `data:image/jpeg;base64,${base64Image}`,
    },
  });

  userContent.push({ 
    type: "text", 
    text: "Lütfen yüklenen pide görselini referans görsel(ler) ile karşılaştırarak kalite analizi yap." 
  });

  messages.push({ role: "user", content: userContent });

  const response = await openai.chat.completions.create({
    model: "gemini-2.5-pro",
    messages,
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "quality_analysis",
        schema: {
          type: "object",
          properties: {
            detectedIssues: {
              type: "array",
              items: { type: "string" },
              description: "List of quality issue titles found in the pide "
            },
            isQualityOk: {
              type: "boolean",
              description: "Whether the pide meets quality standards"
            },
            confidence: {
              type: "number",
              minimum: 0,
              maximum: 100,
              description: "Confidence percentage (0-100) of the quality analysis"
            },
            explanation: {
              type: "string",
              description: "Detailed explanation of the quality analysis in Turkish"
            }
          },
          required: ["detectedIssues", "isQualityOk", "confidence", "explanation"],
          additionalProperties: false
        }
      }
    },
    max_tokens: 51000,
    temperature: 0.1,
  });

  const aiResponse = response.choices[0]?.message?.content;
  if (!aiResponse) {
    throw new Error('No response from AI for quality analysis');
  }
  console.log('AI Ham Yanıtı (Tip Tespiti):', aiResponse);
  const parsedResponse = extractJson(aiResponse);
  return QualityAnalysisResultSchema.parse(parsedResponse);
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const image = formData.get('image') as File;

    if (!image) {
      return NextResponse.json({ error: 'No image provided' }, { status: 400 });
    }

    // Convert uploaded image to base64
    const bytes = await image.arrayBuffer();
    const buffer = Buffer.from(bytes);
    const base64Image = buffer.toString('base64');

    // Step 1: Detect pide type(s)
    console.log('Step 1: Detecting pide type(s)...');
    const typeResult = await detectPideType(base64Image);
    console.log('Detected types:', typeResult.detectedTypes);

    // Step 2: Load reference images for detected types
    console.log('Step 2: Loading reference images...');
    const referenceImages: { type: string; base64: string; mimeType: string }[] = [];
    
    for (const pideType of typeResult.detectedTypes) {
      const referenceBase64 = await loadReferenceImage(pideType);
      if (referenceBase64) {
        const imageName = referenceImageMap[pideType];
        const mimeType = getImageMimeType(imageName);
        referenceImages.push({
          type: pideType,
          base64: referenceBase64,
          mimeType
        });
      }
    }

    // Step 3: Analyze quality with reference images
    console.log('Step 3: Analyzing quality with reference images...');
    const qualityResult = await analyzeQuality(base64Image, typeResult.detectedTypes, referenceImages);

    // Combine results
    const result = {
      pideType: typeResult.detectedTypes.join(' + '),
      isQualityOk: qualityResult.isQualityOk,
      issues: qualityResult.detectedIssues,
      confidence: Math.round((typeResult.confidence + qualityResult.confidence) / 2),
      explanation: `${typeResult.explanation}\n\n${qualityResult.explanation}`,
      typeDetection: {
        types: typeResult.detectedTypes,
        confidence: typeResult.confidence,
        explanation: typeResult.explanation
      },
      qualityAnalysis: {
        issues: qualityResult.detectedIssues,
        isQualityOk: qualityResult.isQualityOk,
        confidence: qualityResult.confidence,
        explanation: qualityResult.explanation
      }
    };

    return NextResponse.json(result);

  } catch (error) {
    console.error('Analysis error:', error);
    return NextResponse.json(
      { error: 'Failed to analyze image' },
      { status: 500 }
    );
  }
} 
