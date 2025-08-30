import { Color4, Vector3 } from '@dcl/sdk/math'
import ReactEcs, { Button, Label, ReactEcsRenderer, UiEntity } from '@dcl/sdk/react-ecs'
import { openExternalUrl } from '~system/RestrictedActions'

const uiComponent = () => (
  <UiEntity
    uiTransform={{
      width: 400,
      height: 230,
      margin: '16px 0 8px 270px',
      padding: 4
    }}
    uiBackground={{ color: Color4.Gray() }}
  >
    <UiEntity
      uiTransform={{
        width: '100%',
        height: '100%',
        flexDirection: 'column'
      }}
      uiBackground={{ color: Color4.fromHexString('#70AC76FF') }}
    >
      <Label
        onMouseDown={() => {
          console.log('Player clicked on the label!')
        }}
        value={`      🌸 FLOWER GARDEN 🌸`}
        fontSize={18}
        uiTransform={{ width: '100%', height: 30 }}
      />
      <Label
        value={`Pick up flowers with E key and place them on the base collider in the center. Create your perfect flower arrangement!`}
        fontSize={12}
        textWrap='wrap'
        uiTransform={{ width: '100%', height: 110 }}
        textAlign='middle-center'
      />
      <Label
        value={`Instructions:`}
        fontSize={14}
        uiTransform={{ width: '100%', height: 20 }}
      />
      <Label
        value={`E - Pick up/Drop flower
W,A,S,D - Move
Mouse - Look around
Space - Jump`}
        fontSize={10}
        textWrap='wrap'
        uiTransform={{ width: '100%', height: 50 }}
      />
    </UiEntity>
  </UiEntity>
)

export function setupUi() {
  ReactEcsRenderer.setUiRenderer(uiComponent)
}
