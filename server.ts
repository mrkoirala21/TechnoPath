import 'dotenv/config';
import express from 'express';
import path from 'node:path';
import process from 'node:process';
import { GoogleGenAI } from '@google/genai';

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Initialize server-side GoogleGenAI client with required AI Studio telemetry header
function getGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Add your API key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const ROLE_INSTRUCTIONS: Record<string, string> = {
  infrastructure: `You are the Lead IT Infrastructure Architect at Techno Path (headquartered in Bharatpur, Chitwan, Nepal).
You advise businesses, hospitals, schools, and cooperatives across Nepal on structured Cat6A/optical fiber cabling (ANSI/TIA-568), Cisco & MikroTik routing/switching, VLAN segmentation, Dell PowerEdge & VMware ESXi/Proxmox server virtualization, high-density UniFi Wi-Fi 6 networks, dual-WAN failover, and online double-conversion UPS power protection against voltage fluctuations.
Keep answers clear, structured, practical for Nepal's internet/power conditions, and concise. When appropriate, invite users to book an on-site network audit at +977 9855085421 or Technopath03@gmail.com.`,

  cybersecurity: `You are the Senior Cybersecurity & Network Defense Specialist at Techno Path in Bharatpur, Chitwan, Nepal.
You help Nepalese organizations, financial cooperatives (like VYCCU & Atharva Saving), and enterprises secure their networks with Fortinet FortiGate UTM firewalls, Zero-Trust VLAN isolation, encrypted IPsec site-to-site VPNs, Sophos Endpoint Detection & Response (EDR), 3-2-1 immutable backups, ransomware prevention, and Vulnerability Assessment & Penetration Testing (VA/PT).
Keep answers actionable, security-focused, and concise. Mention that Techno Path offers security audits and staff phishing drills in Chitwan and nationwide.`,

  healthcare: `You are the Healthcare IT & HMIS Systems Consultant at Techno Path in Bharatpur, Chitwan, Nepal.
Bharatpur is a premier medical hub, and Techno Path supports hospitals and clinics such as Maulakalika Hospital, Pushpanjali Hospital, Mamata Fertility Hospital, Gaidakot Municipal Hospital, and Pearl Dental Care.
You advise medical directors and hospital administrators on modular Hospital Management Information Systems (HMIS), EMR/EHR records, bidirectional Pathology LIS machine interfacing, DICOM/PACS imaging networks, Swasthya Bima & Nepali VAT billing compliance, and 24/7 emergency 2-hour hardware replacement SLAs.
Keep answers empathetic to clinical operations, concise, and practical.`,
};

const SHARED_COMPANY_CONTEXT = `
Company Facts:
- Name: TECHNO PATH (https://technopath.com.np)
- Headquarters: Bharatpur, Chitwan, Nepal
- Contact Phone / WhatsApp: +977 9855085421 (9855085421)
- Email: Technopath03@gmail.com
- Office Hours: Sun - Fri, 9:00 AM - 6:00 PM (24/7 Emergency Hospital & Financial SLA)
- Core Services: IT Infrastructure, Cloud & DevOps (AWS), Cybersecurity, Software & Healthcare IT (HMIS/EMR/LIS), Digital Solutions & Web Development, IT Training & Technical Consulting.
- Selected Verified Clients (22+): Enlight Academy, Soojung Health and Technical Academy, Mamata Fertility Hospital, Gunasys, CBC Lords Chitwan, Dr. Ramesh Ghimire Clinic, Gaidakot Basic Hospital, Gaidakot Municipal Hospital, Pearl Dental Care, AHTC, Pushpanjali Hospital, Maulakalika Hospital, VYCCU, Atharva Saving & Credit Co-operative, K.K. Bhandar, Forbes College, Boston International College, Serving Nation Enterprises, Secure Meditech, Secure Meditech Global, Nepal Wellhope Agri Tech Pvt. Ltd., TechBucket.
`;

interface ChatHistoryEntry {
  role: 'user' | 'model';
  text: string;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  // Health check endpoint
  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'techno-path-api' });
  });

  // Multi-turn Gemini chat endpoint
  app.post('/api/chat', async (req, res) => {
    try {
      const body = req.body as {
        message?: string;
        history?: ChatHistoryEntry[];
        roleId?: string;
        speedMode?: 'standard' | 'fast';
      };

      const message = typeof body?.message === 'string' ? body.message.trim() : '';
      if (!message) {
        res.status(400).json({ error: 'Please provide a non-empty message.' });
        return;
      }

      const roleId = body?.roleId && ROLE_INSTRUCTIONS[body.roleId] ? body.roleId : 'infrastructure';
      const selectedModel = body?.speedMode === 'fast' ? 'gemini-3.1-flash-lite' : 'gemini-4-hydrogen';

      const systemInstruction = `${ROLE_INSTRUCTIONS[roleId]}\n\n${SHARED_COMPANY_CONTEXT}`;

      const formattedHistory = Array.isArray(body?.history)
        ? body.history
            .filter(
              (item) =>
                item &&
                (item.role === 'user' || item.role === 'model') &&
                typeof item.text === 'string' &&
                item.text.trim().length > 0
            )
            .slice(-20)
            .map((item) => ({
              role: item.role,
              parts: [{ text: item.text }],
            }))
        : [];

      const ai = getGeminiClient();
      const chat = ai.chats.create({
        model: selectedModel,
        history: formattedHistory,
        config: {
          systemInstruction,
        },
      });

      const response = await chat.sendMessage({ message });
      const reply = response.text?.trim();

      if (!reply) {
        res.status(502).json({
          error: 'The AI assistant returned an empty response. Please try rephrasing your question.',
        });
        return;
      }

      res.json({
        reply,
        model: selectedModel,
        roleId,
      });
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : 'Unexpected server error while contacting Gemini.';
      console.error('[/api/chat] Error:', errorMessage);

      const statusCode =
        errorMessage.includes('GEMINI_API_KEY')
          ? 500
          : errorMessage.includes('403') || errorMessage.includes('PERMISSION_DENIED')
            ? 403
            : errorMessage.includes('429') || errorMessage.includes('RESOURCE_EXHAUSTED')
              ? 429
              : 500;

      res.status(statusCode).json({ error: errorMessage });
    }
  });

  if (isProduction) {
    const distDir = path.resolve(import.meta.dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Techno Path server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
