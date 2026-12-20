import { useRouter } from "expo-router";

import { BaseButton, BaseScreen, BaseScrollView, BaseText, BaseView } from "@amps-ui";

import { IssueMethodCard } from "./issue-method-card";

const MANUAL_ICON = { ios: "square.and.pencil", android: "edit_square" } as const;
const QR_CODE_ICON = { ios: "qrcode.viewfinder", android: "qr_code_scanner" } as const;
const STATION_ICON = { ios: "ev.charger", android: "ev_station" } as const;

export function NewIssueScreen() {
  const router = useRouter();

  return (
    <BaseScreen bottomBorder>
      <BaseScrollView background="background" padding="lg" gap="lg">
        <BaseView gap="xs">
          <BaseText variant="title">New issue</BaseText>
          <BaseText color="textMuted">Choose how to log it.</BaseText>
        </BaseView>

        <IssueMethodCard
          icon={MANUAL_ICON}
          title="Manual entry"
          description="Fill in the details and pick the station and device yourself."
        >
          <BaseButton title="Fill in the form" onPress={() => router.push("/new-issue/manual")} />
        </IssueMethodCard>
        <IssueMethodCard
          icon={QR_CODE_ICON}
          title="Device QR code"
          description="Scan the QR code on a charger to log an issue for that device."
          isUnderConstruction
        />
        <IssueMethodCard
          icon={STATION_ICON}
          title="Station record"
          description="Go through every device at a station and record its issues in one pass."
          isUnderConstruction
        />
      </BaseScrollView>
    </BaseScreen>
  );
}
