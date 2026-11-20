/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CreatorVideoShowcase } from './CreatorVideoShowcase.tsx';

interface CreatorWorkspaceVisualProps {
  onEnterPlayground: () => void;
}

export const CreatorWorkspaceVisual: React.FC<CreatorWorkspaceVisualProps> = ({
  onEnterPlayground,
}) => {
  return <CreatorVideoShowcase onLaunchBuilder={onEnterPlayground} variant="studio" />;
};
