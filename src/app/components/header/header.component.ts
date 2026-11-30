import {Component, Input, OnDestroy, OnInit} from '@angular/core';
import { BatteryStatus } from '@awesome-cordova-plugins/battery-status/ngx';
import { Subscription } from 'rxjs';
import { take } from 'rxjs/operators';

@Component({
    selector: 'app-header',
    templateUrl: './header.component.html',
    styleUrls: ['./header.component.scss'],
})
export class HeaderComponent implements OnInit, OnDestroy{
    @Input() title = 'ArtSpot';
    @Input() icon = 'assets/logo.svg';
    batteryLevel: number;
    batterySubscription: Subscription;

    constructor(private battery: BatteryStatus){
    }

    ngOnInit(){
        // Battery status is a Cordova plugin: it is only available on a device.
        this.batterySubscription = this.battery.onChange().pipe(take(1)).subscribe(
            data => this.batteryLevel = data.level,
            () => this.batteryLevel = undefined
        );
    }

    ngOnDestroy(){
        this.batterySubscription?.unsubscribe();
    }
}
