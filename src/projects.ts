export const github = 'https://github.com/Aryan717317'
export const email = 'ar22073yan@gmail.com'
export const projects = [
 { name:'Atlas', slug:'Multimodal-Agentic-RAG-', summary:'Search across papers, videos and PDFs. Trace every answer back to its source.', tech:['Python','FastAPI','SQLite'], theme:'#53f8ff',
   premise:'A citation is only useful if you can find the line that supports it. Atlas checks proposed quotes against the retrieved text before showing them.',
   steps:[['Collect','Text from a paper, image or transcript is kept with its source.'],['Retrieve','A query pulls the most relevant passages into context.'],['Verify','The checker compares each quote with the original passage and rejects unsupported quotes.']]},
 { name:'Agentic Coding System', slug:'Agentic-Coding-System', summary:'Approve a plan, watch an agent write code and follow a failing test through to a fix.', tech:['Python','LangGraph','Docker'], theme:'#ff7948',
   premise:'When a test breaks, regenerating the entire project can undo working code. I built a loop that passes the failure back to the agent so it can make a targeted repair.',
   steps:[['Plan','The agent turns a request into steps and waits for approval.'],['Run','Generated code runs in a container and streams test output.'],['Repair','A failed test drives a focused change. The agent then reruns the checks.']]},
 { name:'Foresight', slug:'Foresight', summary:'Follow a live stream of metrics from the first unusual reading to service recovery.', tech:['PyTorch','Kafka','Kubernetes'], theme:'#b1a1ff',
   premise:'A single spike rarely explains a service failure. Foresight looks for unusual sequences in telemetry and connects detection to recovery actions.',
   steps:[['Stream','Kafka carries time-ordered observations from the monitored service.'],['Detect','A recurrent model checks for changes in the pattern over time.'],['Respond','A controller can scale a deployment or restart an unhealthy pod.']]},
 { name:'Halo Link', slug:'Halo-Link', summary:'Pair two devices with a QR code. Send a file over Wi-Fi and resume after a dropped connection.', tech:['Go','Wails','Wi-Fi'], theme:'#adffbb',
   premise:'A network interruption halfway through a file transfer shouldn’t force a restart. Halo Link connects devices on the same network and keeps track of transfer progress.',
   steps:[['Pair','Scan a QR code to connect a phone to the desktop client.'],['Send','The devices transfer data directly across the local network.'],['Resume','After reconnection, continue the interrupted transfer from its saved position.']]}
]
export const experience = [
 ['Parsewave AI','Software Engineer Intern','Jul – Oct 2026','I integrated Razorpay checkout and webhooks so orders could update even when a payment confirmation arrived after the customer left the page.'],
 ['Konect U','AI/ML Intern','Dec 2025 – Mar 2026','I turned roughly 100,000 documents into a searchable knowledge graph. I combined graph and vector retrieval to help readers trace an answer back to its source.'],
 ['Riyadh Furniture Factory','Software Developer Intern','Jun – Aug 2025','I built product browsing and checkout flows for a Next.js storefront and worked with the business team to test three releases.']
]
