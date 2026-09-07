import type { ComponentType } from 'react';

export type PublicSourceReference = {
  id?: string;
  url: string;
  title: string;
  publisher?: string;
  year?: string | number;
  supports?: string;
};

export type PublicSourceReferencesProps = {
  references?: readonly PublicSourceReference[];
  title?: string;
  note?: string;
  headingId?: string;
};

declare const PublicSourceReferences: ComponentType<PublicSourceReferencesProps>;

export default PublicSourceReferences;
