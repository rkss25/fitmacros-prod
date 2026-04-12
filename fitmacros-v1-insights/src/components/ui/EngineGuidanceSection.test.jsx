import React from 'react';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';

import EngineGuidanceSection from './EngineGuidanceSection';

describe('EngineGuidanceSection', () => {
  it('uses general guidance defaults', () => {
    render(
      <EngineGuidanceSection
        insights={[{ id: 'g1', title: 'Stay consistent', description: 'Nice work.', tone: 'positive' }]}
      />
    );

    expect(screen.getByText('GUIDANCE')).toBeInTheDocument();
    expect(screen.getByText('Stay consistent')).toBeInTheDocument();
  });

  it('uses target guidance defaults and can render empty state', () => {
    render(
      <EngineGuidanceSection
        variant="target"
        insights={[]}
        hideWhenEmpty={false}
      />
    );

    expect(screen.getByText('TARGET GUIDANCE')).toBeInTheDocument();
    expect(screen.getByText('No target guidance yet')).toBeInTheDocument();
  });
});
