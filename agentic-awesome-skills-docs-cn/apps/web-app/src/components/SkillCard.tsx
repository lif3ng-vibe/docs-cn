import { catalogNavigationState } from '../utils/catalogNavigation';
import React from 'react';
import { Link, useLocation } from 'react-router';
import { SkillStarButton } from './SkillStarButton';
import { Icon } from './ui/Icon';
import type { Skill } from '../types';
import { toIndexableRoutePath } from '../utils/seo';

interface SkillCardProps {
  skill: Skill;
  starCount: number;
  matchExplanation?: string;
  shortlisted?: boolean;
  onToggleShortlist?: (skillId: string) => void;
}

export const SkillCard = React.memo(({ skill, starCount, matchExplanation, shortlisted = false, onToggleShortlist }: SkillCardProps) => {
  const location = useLocation();
  return (
    <article className="skill-row group">
      <Link
        state={catalogNavigationState(location)}
        to={toIndexableRoutePath(`/skill/${skill.id}`)}
        className="skill-row__link"
        aria-label={`阅读技能 ${skill.name}`}
      >
        <div className="skill-row__mark" aria-hidden="true">
          <Icon name="book" size={22} />
        </div>
        <div className="skill-row__content">
          <div className="skill-row__titleline">
            <h3>@{skill.name}</h3>
            <span>{skill.category || '未分类'}</span>
          </div>
          <p>{skill.description}</p>
          {matchExplanation && <p className="skill-row__match">{matchExplanation}</p>}
          <div className="skill-row__meta">
            <span>风险：<strong>{skill.risk || '未知'}</strong></span>
            {skill.date_added && <span>添加于 {skill.date_added}</span>}
          </div>
        </div>
        <span className="skill-row__open">
          打开技能
          <Icon name="arrowRight" size={16} className="ml-1 h-4 w-4" />
        </span>
      </Link>
      <div className="skill-row__save">
        {onToggleShortlist && (
          <button
            type="button"
            className={`skill-row__shortlist ${shortlisted ? 'is-active' : ''}`}
            aria-pressed={shortlisted}
            aria-label={shortlisted ? '已在候选清单' : '加入候选清单'}
            onClick={() => onToggleShortlist(skill.id)}
          >
            <span>{shortlisted ? '已在候选清单' : '加入候选清单'}</span>
          </button>
        )}
        <SkillStarButton
          skillId={skill.id}
          communityCount={starCount}
          variant="default"
        />
      </div>
    </article>
  );
});

SkillCard.displayName = 'SkillCard';
