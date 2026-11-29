import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
  Box,
  Button,
  Typography,
  Slider,
  Chip,
  Collapse,
  Tooltip,
  IconButton
} from '@mui/material';
import {
  KeyboardArrowDown,
  KeyboardArrowUp,
  Undo as UndoIcon,
  Remove as RemoveIcon,
  Add as AddIcon
} from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import { VisualEffect, InputSource } from '../../types/visualEffects';
import { ControlPanelStyles } from './ControlPanelStyles';
import { EffectList } from './EffectList';
import { orientationGroups, CONDITION_STAGE_MARKS } from './ControlPanelConstants';
import { ConditionType } from '../../types/visualEffects';

interface ControlPanelProps {
  effects: VisualEffect[];
  onToggle: (id: string) => void;
  onIntensityChange: (id: string, intensity: number) => void;
  onIntensityCommit?: (id: string, intensity: number) => void;
  onDeselectAll: () => void;
  diplopiaSeparation?: number;
  diplopiaDirection?: number;
  onDiplopiaSeparationChange?: (separation: number) => void;
  onDiplopiaDirectionChange?: (direction: number) => void;
  visualizerSlot?: React.ReactNode;
  inputSource?: InputSource;
  onUndo?: () => void;
  canUndo?: boolean;
}

const ControlPanel: React.FC<ControlPanelProps> = ({
  effects,
  onToggle,
  onIntensityChange,
  onIntensityCommit,
  onDeselectAll,
  diplopiaSeparation = 1.0,
  diplopiaDirection = 0.0,
  onDiplopiaSeparationChange,
  onDiplopiaDirectionChange,
  visualizerSlot,
  inputSource,
  onUndo,
  canUndo = false
}) => {
  const { t } = useTranslation();
  // State for highlighted effect in the list (for UI indication)
  const [highlightedEffect, setHighlightedEffect] = useState<VisualEffect | null>(
    effects.find(effect => effect.enabled) || null
  );

  // Track if selected conditions summary is expanded
  const [showSelectedConditions, setShowSelectedConditions] = useState(false);

  // Aria-live announcement for intensity changes (debounced)
  const [intensityAnnouncement, setIntensityAnnouncement] = useState('');
  const intensityTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Get all enabled effects for the combined preview (memoized)
  const enabledEffects = useMemo(() =>
    effects.filter(effect => effect.enabled),
    [effects]
  );

  // Handler for when an effect is clicked in the list (memoized)
  const handleEffectClick = useCallback((effect: VisualEffect) => {
    setHighlightedEffect(effect);
  }, []);

  // Handler that combines toggling and highlighting an effect (memoized)
  const handleToggleAndSelect = useCallback((effect: VisualEffect, e: React.SyntheticEvent) => {
    // Stop propagation to prevent triggering the ListItem click
    e.stopPropagation();

    // Toggle the effect
    onToggle(effect.id);

    // If we're enabling an effect, highlight it
    const isCurrentlyEnabled = effect.enabled;
    if (!isCurrentlyEnabled) {
      setHighlightedEffect(effect);
    }
  }, [onToggle]);

  // Handler for orientation changes in grouped conditions
  const handleOrientationChange = useCallback((groupKey: string, orientation: 'left' | 'right') => {
    const group = orientationGroups[groupKey];
    if (!group) return;

    const leftEffect = effects.find(e => e.id === group.leftCondition);
    const rightEffect = effects.find(e => e.id === group.rightCondition);

    if (orientation === 'left') {
      // Enable left, disable right
      if (rightEffect?.enabled) {
        onToggle(rightEffect.id);
      }
      if (leftEffect && !leftEffect.enabled) {
        onToggle(leftEffect.id);
      }
      // Update highlighted effect to show correct preview
      if (leftEffect) {
        setHighlightedEffect(leftEffect);
      }
    } else {
      // Enable right, disable left
      if (leftEffect?.enabled) {
        onToggle(leftEffect.id);
      }
      if (rightEffect && !rightEffect.enabled) {
        onToggle(rightEffect.id);
      }
      // Update highlighted effect to show correct preview
      if (rightEffect) {
        setHighlightedEffect(rightEffect);
      }
    }
  }, [effects, onToggle]);

  // Debounced intensity change handler that also announces to screen readers
  const handleIntensityChange = useCallback((id: string, intensity: number) => {
    onIntensityChange(id, intensity);

    // Debounce the screen reader announcement
    if (intensityTimerRef.current) {
      clearTimeout(intensityTimerRef.current);
    }
    const effect = effects.find(e => e.id === id);
    if (effect) {
      intensityTimerRef.current = setTimeout(() => {
        setIntensityAnnouncement(
          `${effect.name} severity: ${Math.round(intensity * 100)}%`
        );
      }, 300);
    }
  }, [onIntensityChange, effects]);

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (intensityTimerRef.current) {
        clearTimeout(intensityTimerRef.current);
      }
    };
  }, []);

  // Get enabled effects count for display
  const enabledEffectsCount = enabledEffects.length;

  // Get the current version of the highlighted effect from the effects array
  const currentHighlightedEffect = highlightedEffect
    ? effects.find(e => e.id === highlightedEffect.id)
    : null;

  return (
    <>
      <ControlPanelStyles />
      <Box
        role="region"
        aria-label={t('controlPanel.ariaLabel', 'Vision condition controls')}
        sx={{ flex: 1, display: 'flex', flexDirection: 'column' }}
      >
        {/* Screen Reader Announcements for Condition Changes */}
        <Box
          component="div"
          aria-live="polite"
          aria-atomic="true"
          sx={{
            position: 'absolute',
            left: '-10000px',
            width: '1px',
            height: '1px',
            overflow: 'hidden'
          }}
        >
          {effects.filter(e => e.enabled).length > 0 &&
            `Vision conditions enabled: ${effects.filter(e => e.enabled).map(e => e.name).join(', ')}`
          }
        </Box>

        {/* Screen Reader Announcements for Intensity Changes */}
        <Box
          component="div"
          aria-live="polite"
          aria-atomic="true"
          sx={{
            position: 'absolute',
            left: '-10000px',
            width: '1px',
            height: '1px',
            overflow: 'hidden'
          }}
        >
          {intensityAnnouncement}
        </Box>

        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2, alignItems: 'flex-start', flex: 1, overflowX: { xs: 'hidden', md: 'visible' } }}>
          {/* Left side: List of vision conditions */}
          <Box sx={{ order: { xs: 2, md: 1 }, flex: '1', width: { xs: '100%', md: 'auto' } }}>
            <EffectList
              effects={effects}
              highlightedEffect={highlightedEffect}
              enabledEffectsCount={enabledEffectsCount}
              diplopiaSeparation={diplopiaSeparation}
              diplopiaDirection={diplopiaDirection}
              onEffectClick={handleEffectClick}
              onToggleAndSelect={handleToggleAndSelect}
              onIntensityChange={onIntensityChange}
              onDiplopiaSeparationChange={onDiplopiaSeparationChange}
              onDiplopiaDirectionChange={onDiplopiaDirectionChange}
              onOrientationChange={handleOrientationChange}
            />
          </Box>

          {/* Right side: Live visualizer + controls */}
          <Box sx={{
            order: { xs: 1, md: 2 },
            flex: '1.5',
            position: 'sticky',
            top: { xs: 'calc(56px + env(safe-area-inset-top))', md: 16 },
            zIndex: 10,
            alignSelf: 'flex-start',
            width: { xs: '100%', md: 'auto' },
            minWidth: { md: '500px' },
            mx: { xs: -1.5, md: 0 },
            bgcolor: { xs: 'background.default', md: 'transparent' },
            boxShadow: { xs: '0 8px 16px -12px rgba(0,0,0,.6)', md: 'none' },
          }}>
            <Box sx={{ aspectRatio: '16 / 9', maxHeight: { xs: '42svh', md: 'none' }, overflow: 'hidden' }}>
              {visualizerSlot}
            </Box>

            {/* Severity slider - shown when there's a highlighted effect that's enabled */}
            {currentHighlightedEffect?.enabled && (
              <Box data-tour-step="severity" sx={{ mt: 2, px: 1 }}>
                <Typography variant="body2" sx={{ mb: 1, fontWeight: 500, color: 'text.secondary' }}>
                  {currentHighlightedEffect.name} {t('controlPanel.severity', 'Severity')}: {Math.round(currentHighlightedEffect.intensity * 100)}%
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <IconButton
                    aria-label={t('controlPanel.decreaseSeverity', 'Decrease severity')}
                    onClick={() => {
                      const newVal = Math.max(0, currentHighlightedEffect.intensity - 0.1);
                      onIntensityCommit?.(currentHighlightedEffect.id, newVal);
                    }}
                    size="small"
                    sx={{ minWidth: 44, minHeight: 44 }}
                  >
                    <RemoveIcon />
                  </IconButton>
                  <Slider
                    value={currentHighlightedEffect.intensity * 100}
                    onChange={(_, value) => handleIntensityChange(currentHighlightedEffect.id, (value as number) / 100)}
                    onChangeCommitted={(_, value) => onIntensityCommit?.(currentHighlightedEffect.id, (value as number) / 100)}
                    valueLabelDisplay="auto"
                    valueLabelFormat={value => `${value}%`}
                    getAriaValueText={(value) => `${value}%`}
                    marks={CONDITION_STAGE_MARKS[currentHighlightedEffect.id as ConditionType] || false}
                    aria-label={`Adjust ${currentHighlightedEffect.name} severity`}
                    sx={{
                      flex: 1,
                      ...(CONDITION_STAGE_MARKS[currentHighlightedEffect.id as ConditionType] && {
                        mb: 3,
                        '& .MuiSlider-markLabel': {
                          fontSize: '0.65rem',
                          color: 'text.secondary',
                          whiteSpace: 'nowrap',
                        },
                      }),
                    }}
                  />
                  <IconButton
                    aria-label={t('controlPanel.increaseSeverity', 'Increase severity')}
                    onClick={() => {
                      const newVal = Math.min(1, currentHighlightedEffect.intensity + 0.1);
                      onIntensityCommit?.(currentHighlightedEffect.id, newVal);
                    }}
                    size="small"
                    sx={{ minWidth: 44, minHeight: 44 }}
                  >
                    <AddIcon />
                  </IconButton>
                </Box>
              </Box>
            )}

            {/* Conditions count + Deselect All */}
            <Box sx={{ mt: 2 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                {enabledEffectsCount > 0 ? (
                  <Chip
                    label={t('controlPanel.conditionsSelected', { count: enabledEffectsCount, defaultValue: `${enabledEffectsCount} condition${enabledEffectsCount > 1 ? 's' : ''} selected` })}
                    color="primary"
                    onClick={() => setShowSelectedConditions(!showSelectedConditions)}
                    onDelete={() => setShowSelectedConditions(!showSelectedConditions)}
                    deleteIcon={showSelectedConditions ? <KeyboardArrowUp /> : <KeyboardArrowDown />}
                    sx={{ cursor: 'pointer' }}
                  />
                ) : (
                  <Box />
                )}
                <Box sx={{ display: 'flex', gap: 1 }}>
                  {onUndo && (
                    <Tooltip title={t('controlPanel.undo', 'Undo')}>
                      <span>
                        <Button
                          variant="outlined"
                          onClick={onUndo}
                          disabled={!canUndo}
                          aria-label={t('controlPanel.undoAriaLabel', 'Undo last action')}
                          size="small"
                          sx={{ minWidth: 'auto', px: 1 }}
                        >
                          <UndoIcon fontSize="small" />
                        </Button>
                      </span>
                    </Tooltip>
                  )}
                  <Button
                    variant="outlined"
                    onClick={onDeselectAll}
                    disabled={enabledEffectsCount === 0}
                    aria-label={t('controlPanel.deselectAllAriaLabel', 'Deselect all vision conditions')}
                    size="small"
                  >
                    {t('buttons.deselectAll', 'Deselect All')}
                  </Button>
                </Box>
              </Box>
              <Collapse in={showSelectedConditions}>
                <Box sx={{
                  mt: 1,
                  p: 1.5,
                  backgroundColor: 'rgba(33, 150, 243, 0.08)',
                  borderRadius: 1,
                  maxHeight: '120px',
                  overflowY: 'auto'
                }}>
                  {enabledEffects.map((effect, index) => (
                    <Typography
                      key={effect.id}
                      variant="body2"
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        py: 0.25,
                        borderBottom: index < enabledEffects.length - 1 ? '1px solid rgba(0,0,0,0.08)' : 'none'
                      }}
                    >
                      <span>{effect.name}</span>
                      <Typography variant="caption" color="text.secondary">
                        {Math.round(effect.intensity * 100)}%
                      </Typography>
                    </Typography>
                  ))}
                </Box>
              </Collapse>
            </Box>
          </Box>
        </Box>
      </Box>
    </>
  );
};

export default ControlPanel;
