import { FC } from "react";
import { ValidationWrapperV1, tooltip } from "@skbkontur/react-ui-validations";
import {
    validateClusterID,
    validateRequiredString,
    validateSched,
    validateTTL,
} from "./Validations/validations";
import { Checkbox, Input } from "@skbkontur/react-ui";
import {
    DEFAULT_TRIGGER_TTL,
    DEFAULT_TRIGGER_TYPE,
    Trigger,
    TriggerSource,
    ValidateTargetsResult,
} from "../../Domain/Trigger";
import { IMetricSourceCluster } from "../../Domain/Metric";
import { defaultNumberEditFormat, defaultNumberViewFormat } from "../../helpers/Formats";
import FormattedNumberInput from "../FormattedNumberInput/FormattedNumberInput";
import ScheduleEdit from "../ScheduleEdit/ScheduleEdit";
import { ValueType, TriggerModeEditor } from "../TriggerModeEditor/TriggerModeEditor";
import { TriggerAlertTimingEditor } from "../TriggerAlertTimingEditor/TriggerAlertTimingEditor";
import StatusSelect from "../StatusSelect/StatusSelect";
import TagDropdownSelect from "../TagDropdownSelect/TagDropdownSelect";
import { Status, StatusesList } from "../../Domain/Status";
import CodeRef from "../CodeRef/CodeRef";
import HelpTooltip from "../HelpTooltip/HelpTooltip";
import EditDescriptionHelp from "./Components/EditDescritionHelp";
import { MetricSourceSelect } from "./Components/MetricSourceSelect";
import { TargetsList } from "./Components/TargetsList";
import { Form, FormRow } from "./Components/Form";
import { Markdown } from "../Markdown/Markdown";
import { ClusterSelect } from "./Components/ClusterSelect";
import { TeamSelect } from "./Components/TeamSelect";
import { useGetUserTeamsQuery } from "../../services/TeamsApi";
import { useCluster } from "../../hooks/useCluster";
import { TriggerDescriptionPreview } from "./Components/TriggerDescriptionPreview/TriggerDescriptionPreview";
import { useAppSelector } from "../../store/hooks";
import { ConfigState } from "../../store/selectors";
import classNames from "classnames/bind";
import styles from "./TriggerEditForm.module.less";

const cn = classNames.bind(styles);

interface IProps {
    data: Partial<Trigger>;
    tags: Array<string>;
    remoteAllowed?: boolean | null;
    metricSourceClusters?: IMetricSourceCluster[] | null;
    onChange: (trigger: Partial<Trigger>, targetIndex?: number) => void;
    validationResult?: ValidateTargetsResult;
}

const TriggerEditForm: FC<IProps> = ({
    data,
    tags: allTags,
    remoteAllowed,
    metricSourceClusters,
    onChange,
    validationResult,
}) => {
    const {
        name,
        desc,
        targets,
        tags,
        expression,
        ttl,
        ttl_state: ttlState,
        sched,
        trigger_source: triggerSource,
        cluster_id,
        trigger_type: triggerType,
        mute_new_metrics: muteNewMetrics,
        alone_metrics: aloneMetrics,
        team_id,
    } = data;

    const { data: teams } = useGetUserTeamsQuery();
    const { grafanaUrls, hasGrafanaConfiguredClusters, isClusterSelected } = useCluster(
        data,
        metricSourceClusters
    );

    const { config } = useAppSelector(ConfigState);

    const triggerModeEditorValue: ValueType = {
        error_value: data.error_value ?? null,
        warn_value: data.warn_value ?? null,
    };

    return (
        <Form>
            <FormRow label="Name">
                <ValidationWrapperV1
                    validationInfo={validateRequiredString(name ?? "")}
                    renderMessage={tooltip("right middle")}
                >
                    <Input
                        width="100%"
                        value={name}
                        onValueChange={(value) => onChange({ name: value })}
                        data-tid="Name"
                    />
                </ValidationWrapperV1>
            </FormRow>
            <FormRow style={{ position: "relative" }} label="Description" useTopAlignForLabel>
                <Markdown
                    showActionHints={false}
                    onValueChange={(value) => onChange({ desc: value })}
                    value={desc || ""}
                    data-tid="Description"
                    markdownViewer={() => (
                        <TriggerDescriptionPreview
                            trigger_id={data.id}
                            name={name ?? ""}
                            description={desc ?? ""}
                        />
                    )}
                />
                <EditDescriptionHelp />
            </FormRow>
            {remoteAllowed && (
                <FormRow label="Data source" singleLineControlGroup>
                    <MetricSourceSelect
                        triggerSource={triggerSource}
                        onSourceChange={(value: TriggerSource) =>
                            onChange({ trigger_source: value })
                        }
                    />
                </FormRow>
            )}
            {metricSourceClusters && triggerSource && (
                <FormRow label="Cluster">
                    <ValidationWrapperV1
                        validationInfo={validateClusterID(
                            cluster_id,
                            triggerSource,
                            metricSourceClusters
                        )}
                        renderMessage={tooltip("right middle")}
                    >
                        <ClusterSelect
                            triggerSource={triggerSource}
                            metricSourceClusters={metricSourceClusters}
                            onChange={onChange}
                            clusterID={cluster_id}
                        />
                    </ValidationWrapperV1>
                </FormRow>
            )}
            <FormRow label="Target" useTopAlignForLabel>
                <TargetsList
                    targets={targets ?? [""]}
                    alone_metrics={aloneMetrics ?? {}}
                    trigger_source={triggerSource ?? TriggerSource.GRAPHITE_LOCAL}
                    grafanaUrls={grafanaUrls}
                    validationResult={validationResult}
                    onChange={(value) => onChange(value)}
                    isClusterSelected={isClusterSelected}
                    hasGrafanaConfiguredClusters={hasGrafanaConfiguredClusters}
                />
            </FormRow>

            <FormRow>
                <TriggerModeEditor
                    triggerType={triggerType ?? DEFAULT_TRIGGER_TYPE}
                    value={triggerModeEditorValue}
                    expression={expression ?? ""}
                    validateExpression={validateRequiredString}
                    disableSimpleMode={targets && targets.length > 1}
                    onChange={onChange}
                />
            </FormRow>

            <FormRow label="Alert timing" singleLineControlGroup>
                <TriggerAlertTimingEditor
                    warnFor={data.warn_for ?? 0}
                    errorFor={data.error_for ?? 0}
                    warnKeepFiringFor={data.warn_keep_firing_for ?? 0}
                    errorKeepFiringFor={data.error_keep_firing_for ?? 0}
                    onChange={onChange}
                />
                <HelpTooltip>
                    <p>
                        <b>fire after</b> — the condition must continuously evaluate to this status
                        for this many seconds before the alert fires (0 = immediately).
                    </p>
                    <p>
                        <b>keep firing</b> — the alert stays active this many seconds after the
                        condition no longer evaluates to this status.
                    </p>
                </HelpTooltip>
            </FormRow>

            <FormRow singleLineControlGroup>
                <StatusSelect
                    value={ttlState}
                    availableStatuses={StatusesList.filter((x) => x !== Status.EXCEPTION)}
                    onChange={(value) => onChange({ ttl_state: value })}
                />
                <span>if has no value for</span>
                <ValidationWrapperV1
                    validationInfo={validateTTL(ttl)}
                    renderMessage={tooltip("right middle")}
                >
                    <FormattedNumberInput
                        width={80}
                        value={typeof ttl === "number" ? ttl : DEFAULT_TRIGGER_TTL}
                        editFormat={defaultNumberEditFormat}
                        viewFormat={defaultNumberViewFormat}
                        onValueChange={(value) => onChange({ ttl: value ?? 0 })}
                    />
                </ValidationWrapperV1>
                <span>seconds</span>
            </FormRow>
            <FormRow singleLineControlGroup>
                <Checkbox
                    checked={muteNewMetrics}
                    onValueChange={(checked) => onChange({ mute_new_metrics: checked })}
                >
                    Mute new metrics notifications
                </Checkbox>
                <HelpTooltip>
                    <div className={cn("new-metrics-help")}>
                        <p>If disabled, Moira will notify you about new metrics.</p>
                        <p>
                            In this case when you start sending new metric you will receive{" "}
                            <CodeRef>NODATA</CodeRef> - <CodeRef>OK</CodeRef> notification.
                        </p>
                    </div>
                </HelpTooltip>
            </FormRow>
            <FormRow label="Schedule">
                <ValidationWrapperV1
                    validationInfo={validateSched(sched)}
                    renderMessage={tooltip("top left")}
                >
                    <ScheduleEdit
                        schedule={sched}
                        onChange={(schedule) => onChange({ sched: schedule })}
                    />
                </ValidationWrapperV1>
            </FormRow>
            {config?.featureFlags.holiday_calendar_enabled && (
                <FormRow singleLineControlGroup>
                    <Checkbox
                        checked={!!data.mute_on_holidays}
                        onValueChange={(value) => onChange({ mute_on_holidays: value })}
                    >
                        Mute on holidays
                    </Checkbox>
                    <HelpTooltip>
                        <div className={cn("new-metrics-help")}>
                            <p>
                                Supress trigger alerts on dates marked in the holiday calendar,
                                usual weekends are not included. Checks and state updates continue.
                            </p>
                            <p>
                                After holidays, alerts resume when the schedule allows, if the state
                                still differs from its pre-holiday state.
                            </p>
                        </div>
                    </HelpTooltip>
                </FormRow>
            )}
            {teams && teams.length > 0 && (
                <FormRow label="Team" singleLineControlGroup>
                    <TeamSelect
                        teams={teams}
                        teamId={team_id}
                        onValueChange={(teamId) => onChange({ team_id: teamId })}
                    />
                    <HelpTooltip>
                        <div>
                            <p>
                                Team identifier. Used to look up triggers associated with a specific
                                team.
                            </p>
                        </div>
                    </HelpTooltip>
                </FormRow>
            )}
            <FormRow label="Tags" useTopAlignForLabel>
                <ValidationWrapperV1
                    validationInfo={
                        tags?.length === 0
                            ? {
                                  type: "submit",
                                  message: "Select at least one tag",
                              }
                            : null
                    }
                    renderMessage={tooltip("right top")}
                >
                    <TagDropdownSelect
                        allowCreateNewTags
                        value={tags ?? []}
                        availableTags={allTags}
                        width={650}
                        onChange={(selectedTags: string[]) =>
                            onChange({
                                tags: selectedTags,
                            })
                        }
                        data-tid="Tags"
                    />
                </ValidationWrapperV1>
            </FormRow>
        </Form>
    );
};

export default TriggerEditForm;
