import { prisma } from '../src/db/client';
import fs from 'fs';

async function exportDistillationData() {
  console.log('Exporting distillation data...');

  try {
    // 1. Fetch high-quality feedback (upvoted agent responses)
    const positiveFeedback = await prisma.feedback.findMany({
      where: { rating: 1 },
      include: { user: true }
    });

    const dataset = positiveFeedback.map(f => ({
      instruction: f.query,
      input: "",
      output: f.response,
      metadata: {
        source: 'rlhf',
        user_role: f.user?.role || 'unknown'
      }
    }));

    // 2. Write to JSONL format for fine-tuning
    const outputPath = './distillation_dataset.jsonl';
    const stream = fs.createWriteStream(outputPath);
    
    dataset.forEach(item => {
      stream.write(JSON.stringify(item) + '\n');
    });
    
    stream.end();
    console.log(`Successfully exported ${dataset.length} samples to ${outputPath}`);
  } catch (error) {
    console.error('Failed to export distillation data:', error);
  } finally {
    await prisma.$disconnect();
  }
}

if (require.main === module) {
  exportDistillationData().catch(console.error);
}
