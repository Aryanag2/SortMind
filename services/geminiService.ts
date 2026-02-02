import { GoogleGenAI, FunctionDeclaration, Type, Tool } from "@google/genai";
import { FileSystemState, FileNode } from "../types";

// Tool Definitions
const listFilesTool: FunctionDeclaration = {
  name: 'list_files',
  description: 'List all files and folders on the desktop (root directory).',
  parameters: {
    type: Type.OBJECT,
    properties: {},
  },
};

const readFileTool: FunctionDeclaration = {
  name: 'read_file_preview',
  description: 'Read the content of a file to understand what it is. Returns first 500 chars.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      fileName: {
        type: Type.STRING,
        description: 'The name of the file to read (e.g., "invoice.pdf").',
      },
    },
    required: ['fileName'],
  },
};

const createFolderTool: FunctionDeclaration = {
  name: 'create_folder',
  description: 'Create a new folder on the desktop.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      name: {
        type: Type.STRING,
        description: 'The name of the new folder.',
      },
    },
    required: ['name'],
  },
};

const moveFileTool: FunctionDeclaration = {
  name: 'move_file',
  description: 'Move a file into a folder.',
  parameters: {
    type: Type.OBJECT,
    properties: {
      fileName: {
        type: Type.STRING,
        description: 'The name of the file to move.',
      },
      destinationFolder: {
        type: Type.STRING,
        description: 'The name of the destination folder.',
      },
    },
    required: ['fileName', 'destinationFolder'],
  },
};

const tools: Tool[] = [
  {
    functionDeclarations: [listFilesTool, readFileTool, createFolderTool, moveFileTool],
  },
];

const SYSTEM_INSTRUCTION = `You are SortMind, an intelligent file organizer for students.
Your goal is to help students clean up their messy desktops by organizing files into logical folders.

Strategies:
1. **Identify Courses**: Look for course codes (CS101, HIST300, MATH202) in filenames or file content. Group these into folders named after the course (e.g., "CS101", "History 300").
2. **Identify Categories**: If a file isn't for a specific course, group it by type (e.g., "Personal", "Internships", "Financial").
3. **Be Proactive**: Read file contents using 'read_file_preview' to make better decisions. Don't just guess by filename.
4. **Communicate**: Before moving, briefly explain your plan (e.g., "I found several files for CS101 and History. I'll create folders for them.").

Always ask for confirmation before executing a large batch of moves, but if the user says "do it" or "clean up", proceed with the plan.
`;

export class GeminiService {
  private ai: GoogleGenAI;
  private model: any;
  private chatSession: any;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
    this.model = this.ai.models; // We will use generateContent mainly, but for chat we use chat
  }

  startChat() {
    this.chatSession = this.ai.chats.create({
      model: 'gemini-3-flash-preview',
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
        tools: tools,
      },
    });
    return this.chatSession;
  }

  async sendMessage(
    message: string, 
    fileSystem: FileSystemState,
    performAction: (action: any) => Promise<string>
  ) {
    if (!this.chatSession) {
      this.startChat();
    }

    // 1. Send user message
    let response = await this.chatSession.sendMessage({ message });
    
    // 2. Handle Tool Calls Loop
    // The SDK handles the tool calls by returning them in the response. 
    // We need to execute them and send the result back.
    
    // We loop until the model returns a text response (no more tool calls)
    while (response.functionCalls && response.functionCalls.length > 0) {
      const functionCalls = response.functionCalls;
      const functionResponseParts = [];

      for (const call of functionCalls) {
        console.log("Gemini called tool:", call.name, call.args);
        
        let result = "Error executing tool.";
        try {
          // Execute the tool locally
          result = await performAction({ name: call.name, args: call.args });
        } catch (e: any) {
          result = `Error: ${e.message}`;
        }

        // Correctly wrap the response in a functionResponse part
        functionResponseParts.push({
          functionResponse: {
            name: call.name,
            id: call.id,
            response: { result: result }
          }
        });
      }

      // Send tool execution results back to the model
      response = await this.chatSession.sendMessage({
         message: functionResponseParts 
      });
    }

    return response.text || '';
  }
}