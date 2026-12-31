'use client';

import React, { useMemo } from 'react';
import { Input } from '@/components/common/Input';
import { Select } from '@/components/common/Select';
import {
  COURSE_SPECIALISATION_OPTIONS,
  EDUCATIONAL_QUALIFICATION_OPTIONS,
  EducationalQualificationOption,
  QUALIFICATION_STREAM_OPTIONS,
  parseQualificationState,
} from '../utils/qualificationOptions';

export interface LeadQualificationFieldsProps {
  educationalQualification?: string;
  streamSpecialisation?: string;
  onChangeQualification: (value: string) => void;
  onChangeStream: (value: string) => void;
  qualificationError?: string;
  streamError?: string;
}

export function LeadQualificationFields({
  educationalQualification,
  streamSpecialisation,
  onChangeQualification,
  onChangeStream,
  qualificationError,
  streamError,
}: LeadQualificationFieldsProps) {
  const parsed = useMemo(
    () => parseQualificationState(educationalQualification, streamSpecialisation),
    [educationalQualification, streamSpecialisation],
  );

  const streamOptions = parsed.qualDropdown
    ? QUALIFICATION_STREAM_OPTIONS[parsed.qualDropdown] || []
    : [];
  const subOptions = parsed.streamDropdown
    ? COURSE_SPECIALISATION_OPTIONS[parsed.streamDropdown] || []
    : [];
  const supportsSubSpecialisation =
    (parsed.qualDropdown === 'Degree' || parsed.qualDropdown === 'Post Graduation') &&
    Boolean(parsed.streamDropdown) &&
    parsed.streamDropdown !== 'Other' &&
    subOptions.length > 0;

  const handleQualificationDropdownChange = (nextQual: string) => {
    // Clear incompatible stream / specialisation whenever Educational Qualification changes
    if (nextQual !== parsed.qualDropdown) {
      onChangeStream('');
    }
    if (!nextQual) {
      onChangeQualification('');
      return;
    }
    if (nextQual === 'Other') {
      onChangeQualification('Other');
      return;
    }
    onChangeQualification(nextQual as EducationalQualificationOption);
  };

  const handleCustomQualificationChange = (text: string) => {
    onChangeQualification(text.trim() ? text : 'Other');
  };

  const handleStreamDropdownChange = (nextStream: string) => {
    if (!nextStream) {
      onChangeStream('');
      return;
    }
    if (nextStream === 'Other') {
      onChangeStream('Other');
      return;
    }
    onChangeStream(nextStream);
  };

  const handleCustomStreamChange = (text: string) => {
    if (parsed.qualDropdown === 'Other') {
      onChangeStream(text);
      return;
    }
    onChangeStream(text.trim() ? text : 'Other');
  };

  const handleSubSpecialisationChange = (nextSub: string) => {
    if (!parsed.streamDropdown || parsed.streamDropdown === 'Other') return;
    if (!nextSub) {
      onChangeStream(parsed.streamDropdown);
      return;
    }
    if (nextSub === 'Other') {
      onChangeStream(`${parsed.streamDropdown} - Other`);
      return;
    }
    onChangeStream(`${parsed.streamDropdown} - ${nextSub}`);
  };

  const handleCustomSubChange = (text: string) => {
    if (!parsed.streamDropdown || parsed.streamDropdown === 'Other') return;
    onChangeStream(text.trim() ? `${parsed.streamDropdown} - ${text}` : `${parsed.streamDropdown} - Other`);
  };

  const streamLabel =
    parsed.qualDropdown === 'Plus Two'
      ? 'Stream / Specialisation'
      : 'Stream / Specialisation';

  return (
    <>
      {/* Field 1: Educational Qualification */}
      <div className="space-y-2">
        <Select
          label="Educational Qualification"
          value={parsed.qualDropdown}
          onChange={(e) => handleQualificationDropdownChange(e.target.value)}
          error={qualificationError}
          options={[
            { label: 'Select Qualification...', value: '' },
            ...EDUCATIONAL_QUALIFICATION_OPTIONS.map((opt) => ({
              label: opt,
              value: opt,
            })),
          ]}
        />
        {parsed.qualDropdown === 'Other' && (
          <Input
            label="Specify Qualification Details"
            placeholder="Enter qualification (e.g. ITI, B.Ed, Certification)"
            value={parsed.customQual}
            onChange={(e) => handleCustomQualificationChange(e.target.value)}
          />
        )}
      </div>

      {/* Field 2: Dynamic Stream / Specialisation */}
      <div className="space-y-2">
        {parsed.qualDropdown === 'Other' ? (
          <Input
            label={streamLabel}
            placeholder="Enter stream or specialisation manually"
            value={parsed.customStream}
            onChange={(e) => handleCustomStreamChange(e.target.value)}
            error={streamError}
          />
        ) : !parsed.qualDropdown ? (
          <Select
            label={streamLabel}
            disabled
            value=""
            onChange={() => {}}
            error={streamError}
            options={[
              { label: 'Select qualification first...', value: '' },
            ]}
          />
        ) : (
          <>
            <Select
              label={streamLabel}
              value={parsed.streamDropdown}
              onChange={(e) => handleStreamDropdownChange(e.target.value)}
              error={streamError}
              options={[
                {
                  label:
                    parsed.qualDropdown === 'Plus Two'
                      ? 'Select Stream...'
                      : parsed.qualDropdown === 'Diploma'
                        ? 'Select Diploma Course...'
                        : parsed.qualDropdown === 'SSLC'
                          ? 'Select Board / Option...'
                          : 'Select Course / Stream...',
                  value: '',
                },
                ...streamOptions.map((opt) => ({
                  label: opt,
                  value: opt,
                })),
              ]}
            />

            {parsed.streamDropdown === 'Other' && (
              <Input
                label="Specify Stream / Specialisation"
                placeholder={`Enter ${parsed.qualDropdown} details manually`}
                value={parsed.customStream}
                onChange={(e) => handleCustomStreamChange(e.target.value)}
              />
            )}

            {supportsSubSpecialisation && (
              <div className="space-y-2">
                <Select
                  label={`${parsed.streamDropdown} Specialisation`}
                  value={parsed.subDropdown}
                  onChange={(e) => handleSubSpecialisationChange(e.target.value)}
                  options={[
                    { label: 'Select Specialisation (Optional)...', value: '' },
                    ...subOptions.map((opt) => ({
                      label: opt,
                      value: opt,
                    })),
                  ]}
                />
                {parsed.subDropdown === 'Other' && (
                  <Input
                    label={`Specify ${parsed.streamDropdown} Specialisation`}
                    placeholder="Enter specialisation manually"
                    value={parsed.customSub}
                    onChange={(e) => handleCustomSubChange(e.target.value)}
                  />
                )}
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
