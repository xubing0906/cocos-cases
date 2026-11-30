import { _decorator, Component, Node, Vec3, math } from 'cc';
const { ccclass, property } = _decorator;

@ccclass('Player')
export class Player extends Component {
    @property(Node)
    public camera: Node | null = null;

    @property
    public speed = 5;

    @property
    public turnSpeed = 8;

    @property(Vec3)
    public cameraOffset = new Vec3(0, 0, 0);

    @property
    public cameraFollowSpeed = 8;

    @property
    public targetZ = -50;

    private _startPosition = new Vec3();
    private _targetPosition = new Vec3();
    private _moveDirection = -1;

    start() {
        this.node.getPosition(this._startPosition);
        this._targetPosition.set(this._startPosition.x, this._startPosition.y, this.targetZ);
        this._faceMoveDirection(0);
    }

    update(deltaTime: number) {
        this._move(deltaTime);
        this._followCamera(deltaTime);
    }

    private _move(deltaTime: number) {
        const position = this.node.position.clone();
        const targetZ = this._moveDirection < 0 ? this.targetZ : this._startPosition.z;
        const distance = targetZ - position.z;
        const step = this.speed * deltaTime;

        if (Math.abs(distance) <= step) {
            position.z = targetZ;
            this._moveDirection *= -1;
        } else {
            position.z += Math.sign(distance) * step;
        }

        this.node.setPosition(position);
        this._faceMoveDirection(deltaTime);
    }

    private _faceMoveDirection(deltaTime: number) {
        const targetAngle = this._moveDirection < 0 ? 180 : 0;
        const rotation = this.node.eulerAngles.clone();
        rotation.y = math.lerp(rotation.y, targetAngle, Math.min(1, this.turnSpeed * deltaTime));
        this.node.setRotationFromEuler(rotation);
    }

    private _followCamera(deltaTime: number) {
        if (!this.camera) {
            return;
        }

        const targetPosition = new Vec3(
            this.node.position.x + this.cameraOffset.x,
            this.node.position.y + this.cameraOffset.y,
            this.node.position.z + this.cameraOffset.z * this._moveDirection,
        );
        const cameraPosition = this.camera.position.clone();
        Vec3.lerp(cameraPosition, cameraPosition, targetPosition, Math.min(1, this.cameraFollowSpeed * deltaTime));
        this.camera.setPosition(cameraPosition);
        this.camera.lookAt(this.node.worldPosition);
    }
}


