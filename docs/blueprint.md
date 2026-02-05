# **App Name**: Cognito AI

## Core Features:

- Voice-to-Memory Conversion: Transcribe voice input to text and structure it into memory nodes with contextual links. Fallback strategy: Display the transcription for manual review and editing.
- Multimodal Memory Input: Accept images and PDFs, perform OCR, extract entities, and create memory nodes. Focus on extracting dates, events, and subjects. Use confidence scores based on OCR quality. Fallback: Allow users to manually add or correct any automatically transcribed information.
- Contextual Recall: Answer vague recall queries by inferring intent, narrowing context, and traversing the memory graph. Utilize Gemini's reasoning to provide relevant results, handling multiple interpretations and insufficient memory by prompting clarifying questions. Display all interpreted data that Gemini reasoned over to arrive at an answer.  
- Priority Inference Tool: Reason over schedules to detect density and infer task priority based on overlap and preparation time. Suggest prioritizing tasks to reduce cognitive load; show the user what data it analyzed as part of its reasoning before the suggestion is shown.
- Memory Node Management: Store memory nodes with confidence tags (explicit, extracted, inferred). Allow users to view and manage these nodes, updating, merging, or resolving conflicting memories. Each stored memory can be updated, tagged, and searched.
- Timeline Display: Display reconstructed memories and suggestions in a clear, chronological timeline. This allows easy scanning of suggestions and memory.
- User Feedback Loop: Implement a user feedback mechanism to rate the accuracy and relevance of recall suggestions, as well as OCR results. This information can be used to continuously refine the model and improve reasoning over time.

## Style Guidelines:

- Primary color: Soft blue (#64B5F6) to promote a calm and assistive feel.
- Background color: Light gray (#F0F4F7), desaturated for minimal distraction.
- Accent color: Muted green (#81C784) for positive affirmations and important tasks. It is approximately 30 degrees to the 'left' of blue on the color wheel, is significantly different in both brightness and saturation to ensure good contrast.
- Headline font: 'Space Grotesk', sans-serif, for headlines; body font: 'Inter', sans-serif, for body text; Note: currently only Google Fonts are supported.
- Use simple, line-based icons to represent memory node types and actions.
- Clean and intuitive layout focused on timeline visualization and easy access to memory nodes.
- Subtle animations to indicate processing and highlight important suggestions.