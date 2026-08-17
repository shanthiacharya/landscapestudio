import React from 'react';
import { Document, Page, View, Text, StyleSheet } from '@react-pdf/renderer';
import { ExpertLandscapeDesign } from '@/lib/types';
import { getPlantList } from '@/lib/designSelectors';

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: 'Helvetica',
    color: '#1f1b10',
  },
  headerBar: {
    backgroundColor: '#95441b',
    marginHorizontal: -40,
    marginTop: -40,
    marginBottom: 20,
    padding: 24,
    paddingHorizontal: 40,
  },
  brand: {
    fontSize: 10,
    color: '#fdf3df',
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  title: {
    fontSize: 20,
    color: '#ffffff',
    fontFamily: 'Helvetica-Bold',
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
    paddingBottom: 12,
    borderBottom: '1pt solid #dbc1b7',
  },
  metaBlock: {
    flexDirection: 'column',
  },
  metaLabel: {
    fontSize: 8,
    color: '#88726a',
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  metaValue: {
    fontSize: 11,
    color: '#1f1b10',
    fontFamily: 'Helvetica-Bold',
  },
  sectionTitle: {
    fontSize: 13,
    fontFamily: 'Helvetica-Bold',
    color: '#95441b',
    marginTop: 18,
    marginBottom: 8,
    paddingBottom: 4,
    borderBottom: '1pt solid #ebe1cf',
  },
  costSummaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: 5,
  },
  costSummaryLabel: {
    color: '#55433b',
  },
  costSummaryValue: {
    fontFamily: 'Helvetica-Bold',
    color: '#1f1b10',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#fdf3df',
    padding: 8,
    marginTop: 4,
    borderRadius: 4,
  },
  totalLabel: {
    fontFamily: 'Helvetica-Bold',
    color: '#845231',
  },
  totalValue: {
    fontFamily: 'Helvetica-Bold',
    color: '#95441b',
    fontSize: 12,
  },
  tableHeader: {
    flexDirection: 'row',
    backgroundColor: '#fdf3df',
    paddingVertical: 5,
    paddingHorizontal: 6,
  },
  tableHeaderCell: {
    fontFamily: 'Helvetica-Bold',
    fontSize: 8,
    color: '#845231',
    textTransform: 'uppercase',
  },
  tableRow: {
    flexDirection: 'row',
    paddingVertical: 6,
    paddingHorizontal: 6,
    borderBottom: '0.5pt solid #ebe1cf',
  },
  tableCell: {
    fontSize: 9,
    color: '#1f1b10',
  },
  itemName: {
    fontFamily: 'Helvetica-Bold',
  },
  itemNote: {
    fontSize: 8,
    color: '#55433b',
    marginTop: 2,
    fontStyle: 'italic',
  },
  colName: { width: '38%' },
  colQty: { width: '10%', textAlign: 'center' },
  colSize: { width: '22%' },
  colWater: { width: '12%' },
  colCost: { width: '18%', textAlign: 'right' },
  hardName: { width: '55%' },
  hardDims: { width: '20%' },
  hardCost: { width: '25%', textAlign: 'right' },
  budgetNote: {
    fontSize: 9,
    color: '#55433b',
    marginTop: 8,
    lineHeight: 1.4,
  },
  focalBox: {
    marginTop: 18,
    padding: 12,
    backgroundColor: '#f7edda',
    borderRadius: 4,
  },
  focalTitle: {
    fontFamily: 'Helvetica-Bold',
    color: '#95441b',
    fontSize: 11,
    marginBottom: 4,
  },
  footer: {
    position: 'absolute',
    bottom: 24,
    left: 40,
    right: 40,
    textAlign: 'center',
    fontSize: 8,
    color: '#88726a',
    borderTop: '0.5pt solid #ebe1cf',
    paddingTop: 8,
  },
});

interface EstimateDocumentProps {
  design: ExpertLandscapeDesign;
  style: string;
  budget: number | null;
  length: number;
  width: number;
}

export const EstimateDocument: React.FC<EstimateDocumentProps> = ({
  design,
  style,
  budget,
  length,
  width,
}) => {
  const cost = design.estimated_cost;

  return (
    <Document title={`${design.design_name} — Contractor Estimate`}>
      <Page size="LETTER" style={styles.page}>
        <View style={styles.headerBar}>
          <Text style={styles.brand}>Landscape Studio AI Engine</Text>
          <Text style={styles.title}>Contractor Cost Estimate & Blueprint</Text>
        </View>

        <View style={styles.metaRow}>
          <View style={styles.metaBlock}>
            <Text style={styles.metaLabel}>Project</Text>
            <Text style={styles.metaValue}>{design.design_name}</Text>
          </View>
          <View style={styles.metaBlock}>
            <Text style={styles.metaLabel}>Style</Text>
            <Text style={styles.metaValue}>{style}</Text>
          </View>
          <View style={styles.metaBlock}>
            <Text style={styles.metaLabel}>Dimensions</Text>
            <Text style={styles.metaValue}>{length}ft × {width}ft ({length * width} sq ft)</Text>
          </View>
          <View style={styles.metaBlock}>
            <Text style={styles.metaLabel}>Target Budget</Text>
            <Text style={styles.metaValue}>{budget === null ? 'No limit set' : `$${budget.toLocaleString()}`}</Text>
          </View>
          <View style={styles.metaBlock}>
            <Text style={styles.metaLabel}>Generated</Text>
            <Text style={styles.metaValue}>{new Date().toLocaleDateString()}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>1. Estimated Material & Labor Cost Summary</Text>
        <View style={styles.costSummaryRow}>
          <Text style={styles.costSummaryLabel}>Botanical Nursery Plants</Text>
          <Text style={styles.costSummaryValue}>${(cost?.plants ?? 0).toLocaleString()}</Text>
        </View>
        <View style={styles.costSummaryRow}>
          <Text style={styles.costSummaryLabel}>Hardscape & Stone Materials</Text>
          <Text style={styles.costSummaryValue}>${(cost?.hardscape ?? 0).toLocaleString()}</Text>
        </View>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total Material Estimate</Text>
          <Text style={styles.totalValue}>${(cost?.total_materials ?? 0).toLocaleString()}</Text>
        </View>

        {design.budget_fit?.target_budget != null && (
          <Text style={styles.budgetNote}>
            {design.budget_fit.within_budget
              ? `This plan fits within the stated $${design.budget_fit.target_budget.toLocaleString()} materials budget.`
              : `This plan is $${(design.budget_fit.final_total - design.budget_fit.target_budget).toLocaleString()} over the stated $${design.budget_fit.target_budget.toLocaleString()} materials budget.`}
            {design.budget_fit.adjustments.length > 0
              ? ` Adjustments made: ${design.budget_fit.adjustments.join(' ')}`
              : ''}
          </Text>
        )}

        <Text style={styles.sectionTitle}>2. Recommended Botanical Species & Quantities</Text>
        <View style={styles.tableHeader}>
          <Text style={[styles.tableHeaderCell, styles.colName]}>Species</Text>
          <Text style={[styles.tableHeaderCell, styles.colQty]}>Qty</Text>
          <Text style={[styles.tableHeaderCell, styles.colSize]}>Mature Size</Text>
          <Text style={[styles.tableHeaderCell, styles.colWater]}>Water</Text>
          <Text style={[styles.tableHeaderCell, styles.colCost]}>Subtotal</Text>
        </View>
        {getPlantList(design).map((p, i) => (
          <View key={i} style={styles.tableRow} wrap={false}>
            <View style={styles.colName}>
              <Text style={[styles.tableCell, styles.itemName]}>{p.common_name}</Text>
              <Text style={styles.itemNote}>{p.scientific_name}</Text>
            </View>
            <Text style={[styles.tableCell, styles.colQty]}>{p.quantity}</Text>
            <Text style={[styles.tableCell, styles.colSize]}>{p.mature_height_ft}ft H × {p.mature_width_ft}ft W</Text>
            <Text style={[styles.tableCell, styles.colWater]}>{p.water_needs}</Text>
            <Text style={[styles.tableCell, styles.colCost]}>${(p.quantity * p.cost_per_unit).toLocaleString()}</Text>
          </View>
        ))}

        <Text style={styles.sectionTitle}>3. Hardscape & Structural Materials</Text>
        <View style={styles.tableHeader}>
          <Text style={[styles.tableHeaderCell, styles.hardName]}>Material</Text>
          <Text style={[styles.tableHeaderCell, styles.hardDims]}>Dimensions</Text>
          <Text style={[styles.tableHeaderCell, styles.hardCost]}>Est. Cost</Text>
        </View>
        {design.hardscape.map((h, i) => (
          <View key={i} style={styles.tableRow} wrap={false}>
            <View style={styles.hardName}>
              <Text style={[styles.tableCell, styles.itemName]}>{h.type.toUpperCase()}</Text>
              <Text style={styles.itemNote}>{h.material}</Text>
            </View>
            <Text style={[styles.tableCell, styles.hardDims]}>{h.dimensions.length}ft × {h.dimensions.width}ft</Text>
            <Text style={[styles.tableCell, styles.hardCost]}>${(h.dimensions.length * h.dimensions.width * h.cost_per_sq_ft).toLocaleString()}</Text>
          </View>
        ))}

        {design.focal_point && (
          <View style={styles.focalBox} wrap={false}>
            <Text style={styles.focalTitle}>4. Focal Feature — {design.focal_point.type.replace('_', ' ').toUpperCase()}</Text>
            <Text style={styles.tableCell}>{design.focal_point.description}</Text>
            <Text style={[styles.itemNote, { marginTop: 4 }]}>
              Dimensions: {design.focal_point.dimensions.width}ft × {design.focal_point.dimensions.depth}ft
            </Text>
          </View>
        )}

        {(design.maintenance_notes || design.seasonal_tips) && (
          <View style={styles.focalBox} wrap={false}>
            {design.maintenance_notes && (
              <>
                <Text style={styles.focalTitle}>Maintenance Notes</Text>
                <Text style={[styles.tableCell, { marginBottom: 8 }]}>{design.maintenance_notes}</Text>
              </>
            )}
            {design.seasonal_tips && (
              <>
                <Text style={styles.focalTitle}>Seasonal Tips</Text>
                <Text style={styles.tableCell}>{design.seasonal_tips}</Text>
              </>
            )}
          </View>
        )}

        <Text style={styles.footer} fixed>
          Generated by Landscape Studio AI Engine — for planning purposes only, confirm final material pricing with your contractor.
        </Text>
      </Page>
    </Document>
  );
};
