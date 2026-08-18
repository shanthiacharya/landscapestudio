/**
 * Example: Using the plant validator
 *
 * This shows how to integrate plant validation into the design pipeline.
 * Not meant to run; just for documentation.
 */

import { validateDesignPlants } from '@/lib/plantValidator';
import { ExpertLandscapeDesign } from '@/lib/types';

// Example 1: Validate a design after generation
async function validateAfterGeneration(design: ExpertLandscapeDesign, yard: { zone: string; sun: string; users: string[] }) {
  const report = validateDesignPlants(design, yard.zone, yard.sun, yard.users);

  console.log(`\n📋 Plant Validation Report`);
  console.log(`========================`);
  console.log(`${report.summary}\n`);

  if (report.issues.length > 0) {
    console.log('Issues found:');
    report.issues.forEach((issue) => {
      const icon = issue.severity === 'critical' ? '🛑' : issue.severity === 'major' ? '⚠️' : 'ℹ️';
      console.log(`\n${icon} ${issue.plant_name}`);
      console.log(`   Issue: ${issue.message}`);
      if (issue.suggestion) {
        console.log(`   Fix: ${issue.suggestion}`);
      }
    });
  }

  return report;
}

// Example 2: Handle validation results in the UI
async function handleValidationResults(design: ExpertLandscapeDesign, report: ReturnType<typeof validateDesignPlants>) {
  if (report.has_critical) {
    // Show blocking error, suggest regenerating with different parameters
    console.log('⛔ Critical issues found. Design cannot be used until resolved.');
    console.log('Suggestion: Regenerate with different parameters or manual edits required.');
    return;
  }

  if (report.issues.length > 0) {
    // Show warning but allow proceeding
    console.log(`⚠️ Found ${report.issues.length} issues. Review before sending to contractor?`);
    // Could show in a sidebar, modal, or inline cards
  }

  console.log('✅ Design is valid. Proceeding to cost estimation and PDF export.');
}

// Example 3: Validator as an API endpoint
async function validateDesignEndpoint(req: { body: { design: ExpertLandscapeDesign; zone: string; sun_exposure: string; yard_users: string[] } }) {
  const { design, zone, sun_exposure, yard_users } = req.body;
  const report = validateDesignPlants(design, zone, sun_exposure, yard_users);
  return {
    status: report.valid ? 200 : 400,
    body: report,
  };
}

// Example usage:
/*
const design = await generateDesign(brief);
const report = validateDesignPlants(
  design,
  '7a',              // USDA zone
  'partial_sun',     // yard sun exposure
  ['Kids', 'Pets']   // who uses yard
);

if (report.has_critical) {
  // Block and alert user
  showError('Cannot proceed: ' + report.summary);
} else if (report.issues.length > 0) {
  // Warn but allow proceeding
  showWarning(report.summary, report.issues);
} else {
  // All clear, proceed to PDF
  exportPdf(design);
}
*/
