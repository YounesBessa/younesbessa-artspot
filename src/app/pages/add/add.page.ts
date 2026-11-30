import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { NativeGeocoder } from '@awesome-cordova-plugins/native-geocoder/ngx';
import { Geolocation } from '@capacitor/geolocation';

import { Art } from '../../models/art';
import { ArtService } from '../../services/art.service';

@Component({
    selector: 'app-add',
    templateUrl: './add.page.html',
    styleUrls: ['./add.page.scss'],
})
export class AddPage implements OnInit {
    art = new Art();

    constructor(
        private geocoder: NativeGeocoder,
        private router: Router,
        private toastCtrl: ToastController,
        private artService: ArtService
    ){}

    ngOnInit(){
        this.fillPosition();
    }

    /**
     * Pre-fills the artwork location with the city the device is in.
     * Reverse geocoding relies on a Cordova plugin, so this only works on a device:
     * in a browser the location is simply left empty.
     */
    async fillPosition(){
        try{
            const position = await Geolocation.getCurrentPosition({enableHighAccuracy: true});
            const results = await this.geocoder.reverseGeocode(position.coords.latitude, position.coords.longitude);
            const address = results.pop();
            if(address?.locality){
                this.art.location = address.locality;
            }
        }catch(error){
            console.warn('Unable to get the current location', error);
        }
    }

    save(){
        this.art.date = this.today();
        this.artService.add(this.art).subscribe(async () => {
            const toast = await this.toastCtrl.create({
                message: 'Votre oeuvre a été ajoutée',
                duration: 5000,
                color: 'success',
            });
            toast.present();
            this.router.navigate(['/list']);
        }, async () => {
            const toast = await this.toastCtrl.create({
                message: 'Impossible d\'ajouter l\'oeuvre, veuillez réessayer',
                duration: 5000,
                color: 'danger',
            });
            toast.present();
        });
    }

    /** Today's date as DD-MM-YYYY, the format used in data.json. */
    private today(): string{
        const now = new Date();
        const pad = (n: number) => String(n).padStart(2, '0');
        return `${pad(now.getDate())}-${pad(now.getMonth() + 1)}-${now.getFullYear()}`;
    }
}
